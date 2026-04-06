const jwt = require('jsonwebtoken');
const config = process.env;

const verifyToken = (req, res, next) => {
    // อ่าน Access Token จาก HttpOnly Cookie
    const token = req.cookies.accessToken;

    if (!token) {
        return res.status(403).json({ message: "A token is required for authentication" });
    }

    try {
        const decoded = jwt.verify(token, config.TOKEN_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

module.exports = verifyToken;