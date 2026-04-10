const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AuditLog = require('../models/auditLog');
const axios = require('axios');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const crypto = require('crypto');

// dummy hash สำหรับ timing attack prevention — generate ตอน startup เพื่อให้ timing สม่ำเสมอ
const DUMMY_HASH = bcrypt.hashSync(require('crypto').randomBytes(16).toString('hex'), 10);

const INVALID_MSG = "Login failed; Invalid user ID or password.";

const FRONTEND_URL = 'http://localhost:5173';

const issueTokensAndSetCookies = async (res, user) => {
    const accessToken = jwt.sign(
        { user_id: user._id, email: user.email, role: user.role },
        process.env.TOKEN_KEY,
        { expiresIn: "15m" }
    );
    const refreshToken = jwt.sign(
        { user_id: user._id },
        process.env.REFRESH_TOKEN_KEY, // ต้องมาจาก .env
        { expiresIn: "7d" }
    );

    user.refresh_token = refreshToken;
    await user.save();

    // Set HttpOnly, Secure Cookies
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    };
    
    res.cookie('accessToken', accessToken, { 
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });
    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return { accessToken };
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!(email && password)) {
            return res.status(400).json({ message: "All input is required" });
        }

        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ message: INVALID_MSG });
        }

        const user = await User.findOne({ email });

        // timing attack prevention: รัน bcrypt เสมอไม่ว่าจะเจอ user หรือไม่
        const hashToCompare = user ? user.password : DUMMY_HASH;
        const isPasswordValid = await bcrypt.compare(password, hashToCompare);

        // ถ้าไม่เจอ user, disabled, หรือ password ผิด → log และ return เหมือนกันหมด
        if (!user || user.status === 'Disabled' || !isPasswordValid) {
            await AuditLog.create({
                user_id: user?._id || null,
                action: 'LOGIN_FAILED',
                details: { email }
            });
            return res.status(401).json({ message: INVALID_MSG });
        }

        // password ถูก → สร้าง tempToken อายุ 5 นาที
        const tempToken = jwt.sign(
            { user_id: user._id, email: user.email, role: user.role },
            process.env.TOKEN_KEY,
            { expiresIn: "5m" }
        );

        // ยังไม่มี totp_secret → บังคับ setup 2FA ก่อน
        if (!user.totp_secret) {
            return res.status(200).json({ require2FASetup: true, tempToken });
        }

        // มี totp_secret แล้ว → ต้องกรอก 6 หลัก
        return res.status(200).json({ require2FA: true, tempToken });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server Error" });
    }
};

const FRONTEND_URL = process.env.FRONTEND_URL;

// Step 1: redirect ไป GitHub เพื่อ login
exports.githubLogin = (req, res) => {
    const state = crypto.randomBytes(16).toString('hex');
    res.cookie('oauth_state', state, { httpOnly: true, maxAge: 10 * 60 * 1000 }); // เก็บ state ลง Cookie 10 นาที
    
    const params = new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID, scope: 'user:email', state });
    res.redirect(`https://github.com/login/oauth/authorize?${params}`);
};

// Step 2: GitHub redirect กลับมาพร้อม code
// ถ้า state มี JWT token → link flow, ถ้าไม่มี → login flow
exports.githubCallback = async (req, res) => {
    try {
        const { code, state } = req.query;
        const savedState = req.cookies.oauth_state;
        if (!state || state !== savedState) return res.redirect(`${FRONTEND_URL}/?error=invalid_state`);
        res.clearCookie('oauth_state');

        // แลก code เป็น access token
        const tokenRes = await axios.post(
            'https://github.com/login/oauth/access_token',
            {
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
            },
            { headers: { Accept: 'application/json' } }
        );

        const accessToken = tokenRes.data.access_token;
        if (!accessToken) return res.redirect(`${FRONTEND_URL}/?error=token_failed`);

        // ดึง github_id จาก GitHub API
        const githubUser = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        const githubId = String(githubUser.data.id);

        // เช็ค state ว่าเป็น link flow หรือ login flow
        let decoded = null;
        if (state) {
            try { decoded = jwt.verify(state, process.env.TOKEN_KEY); } catch { /* ไม่ใช่ JWT = login flow */ }
        }

        if (decoded) {
            // === link flow ===
            const existing = await User.findOne({ github_id: githubId });
            if (existing) return res.redirect(`${FRONTEND_URL}/employee?error=already_linked`);

            await User.findByIdAndUpdate(decoded.user_id, { github_id: githubId });

            await AuditLog.create({
                user_id: decoded.user_id,
                action: 'LINK_GITHUB',
                details: { github_id: githubId }
            });

            return res.redirect(`${FRONTEND_URL}/employee?linked=true`);
        }

        // === login flow ===
        const user = await User.findOne({ github_id: githubId });
        if (!user || user.status === 'Disabled') {
            return res.redirect(`${FRONTEND_URL}/?error=not_linked`);
        }

        await issueTokensAndSetCookies(res, user);

        await AuditLog.create({
            user_id: user._id,
            action: 'LOGIN_SUCCESS_GITHUB',
            details: { email: user.email }
        });

        // ส่ง token ผ่าน fragment (#) แทน query string เพื่อไม่ให้ถูก log ใน server/proxy logs
        res.redirect(`${FRONTEND_URL}/auth/callback#token=${token}`);

    } catch (err) {
        console.log(err);
        res.redirect(`${FRONTEND_URL}/?error=server_error`);
    }
};

// Step 3a: redirect ไป GitHub เพื่อ link (แนบ token ไปใน state)
exports.githubLinkStart = (req, res) => {
    const { token } = req.query;
    if (!token) return res.redirect(`${FRONTEND_URL}/?error=missing_token`);

    try {
        jwt.verify(token, process.env.TOKEN_KEY);
    } catch {
        return res.redirect(`${FRONTEND_URL}/?error=invalid_token`);
    }

    const params = new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID,
        scope: 'user:email',
        state: token,
    });
    res.redirect(`https://github.com/login/oauth/authorize?${params}`);
};

// Step 3b: GitHub callback สำหรับ link — แกะ token จาก state
exports.githubLink = async (req, res) => {
    try {
        const { code, state } = req.query;
        if (!code || !state) return res.redirect(`${FRONTEND_URL}/?error=missing_code`);

        // verify token จาก state
        let decoded;
        try {
            decoded = jwt.verify(state, process.env.TOKEN_KEY);
        } catch {
            return res.redirect(`${FRONTEND_URL}/?error=invalid_token`);
        }

        // แลก code เป็น access token
        const tokenRes = await axios.post(
            'https://github.com/login/oauth/access_token',
            {
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
            },
            { headers: { Accept: 'application/json' } }
        );

        const accessToken = tokenRes.data.access_token;
        if (!accessToken) return res.redirect(`${FRONTEND_URL}/?error=token_failed`);

        // ดึง github_id
        const githubUser = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        const githubId = String(githubUser.data.id);

        // เช็คว่า github_id นี้ถูกผูกกับ account อื่นแล้วไหม
        const existing = await User.findOne({ github_id: githubId });
        if (existing) return res.redirect(`${FRONTEND_URL}/?error=already_linked`);

        // ผูก github_id กับ user ที่ login อยู่ (รู้จาก decoded token)
        await User.findByIdAndUpdate(decoded.user_id, { github_id: githubId });

        await AuditLog.create({
            user_id: decoded.user_id,
            action: 'LINK_GITHUB',
            details: { github_id: githubId }
        });

        res.redirect(`${FRONTEND_URL}/?linked=true`);

    } catch (err) {
        console.log(err);
        res.redirect(`${FRONTEND_URL}/?error=server_error`);
    }
};
// 2FA Setup — สร้าง secret + ส่ง QR code
exports.setup2FA = async (req, res) => {
    try {
        const { tempToken } = req.body;
        if (!tempToken) return res.status(400).json({ message: "tempToken is required" });

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.TOKEN_KEY);
        } catch {
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        const secret = speakeasy.generateSecret({ name: `CompanySystem (${decoded.email})` });
        const qrCode = await QRCode.toDataURL(secret.otpauth_url);

        await User.findByIdAndUpdate(decoded.user_id, { totp_secret: secret.base32 });

        res.status(200).json({ qrCode });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server Error" });
    }
};

// 2FA Verify Setup — verify รหัส 6 หลักแรก แล้วออก token จริง
exports.verifySetup2FA = async (req, res) => {
    try {
        const { tempToken, code } = req.body;
        if (!tempToken || !code) return res.status(400).json({ message: "All input is required" });

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.TOKEN_KEY);
        } catch {
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        const user = await User.findById(decoded.user_id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const verified = speakeasy.totp.verify({
            secret: user.totp_secret,
            encoding: 'base32',
            token: code,
            window: 1
        });

        if (!verified) return res.status(401).json({ message: "รหัสไม่ถูกต้อง" });

        await issueTokensAndSetCookies(res, user);

        await AuditLog.create({
            user_id: user._id,
            action: 'LOGIN_SUCCESS_2FA_SETUP',
            details: { email: user.email }
        });

        res.status(200).json({
            user: { id: user._id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role, is_supervisor: user.is_supervisor }
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server Error" });
    }
};

// 2FA Login — verify รหัส 6 หลักตอน login แล้วออก token จริง
exports.login2FA = async (req, res) => {
    try {
        const { tempToken, code } = req.body;
        if (!tempToken || !code) return res.status(400).json({ message: "All input is required" });

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.TOKEN_KEY);
        } catch {
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        const user = await User.findById(decoded.user_id);
        if (!user || user.status === 'Disabled') return res.status(401).json({ message: "User not found or disabled" });

        const verified = speakeasy.totp.verify({
            secret: user.totp_secret,
            encoding: 'base32',
            token: code,
            window: 1
        });

        if (!verified) return res.status(401).json({ message: "รหัสไม่ถูกต้อง" });

        await issueTokensAndSetCookies(res, user);

        await AuditLog.create({
            user_id: user._id,
            action: 'LOGIN_SUCCESS',
            details: { email: user.email }
        });

        res.status(200).json({
            user: { id: user._id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role, is_supervisor: user.is_supervisor }
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.refreshToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.status(401).json({ message: "No refresh token" });

        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
        const user = await User.findById(decoded.user_id);

        if (!user || user.refresh_token !== refreshToken || user.status === 'Disabled') {
            return res.status(403).json({ message: "Invalid refresh token" });
        }

        const accessToken = jwt.sign({ user_id: user._id, email: user.email, role: user.role }, process.env.TOKEN_KEY, { expiresIn: "15m" });
        
        res.cookie('accessToken', accessToken, { 
            httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 15 * 60 * 1000 
        });

        res.status(200).json({ message: "Token refreshed" });
    } catch (err) { return res.status(403).json({ message: "Invalid token" }); }
};

exports.logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (refreshToken) await User.findOneAndUpdate({ refresh_token: refreshToken }, { refresh_token: null });
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');
        res.status(200).json({ message: "Logged out" });
    } catch (err) { res.status(500).json({ message: "Server Error" }); }
};
