const User = require('../models/user');
const AuditLog = require('../models/auditLog');
const bcrypt = require('bcryptjs');
const { validatePasswordLength, checkPwnedPassword } = require('../utils/passwordValidator');

// สร้าง HR Officer
exports.createHR = async (req, res) => {
    try {
        const { first_name, last_name, email, password, mfa_enabled = false } = req.body;
        if (!(email && password && first_name && last_name)) {
            return res.status(400).json({ message: "All input is required" });
        }

        // เช็ค Password Length
        const lengthCheck = validatePasswordLength(password, mfa_enabled);
        if (!lengthCheck.valid) {
            return res.status(400).json({ message: lengthCheck.message });
        }

        // เช็ค Pwned Password
        const pwnedCheck = await checkPwnedPassword(password);
        if (!pwnedCheck.safe) {
            return res.status(400).json({ message: pwnedCheck.message });
        }

        const oldUser = await User.findOne({ email: email.toLowerCase() });
        if (oldUser) return res.status(409).json({ message: "User already exists" });

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        const hrUser = await User.create({
            first_name, last_name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'HR Officer'
        });
        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'CREATE_HR',
            target_user_id: hrUser._id,
            details: { email: hrUser.email }
        });

        res.status(201).json({ message: "HR Officer created successfully", user: hrUser });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// เปิด/ปิด การใช้งานบัญชีของใครก็ได้
exports.toggleStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // รับค่า Active/Disabled

        if (!['Active', 'Disabled'].includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const user = await User.findByIdAndUpdate(id, { status }, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: "User not found" });

        await AuditLog.create({
            user_id: req.user.user_id,
            action: status === 'Active' ? 'ENABLE_USER' : 'DISABLE_USER',
            target_user_id: user._id,
            details: { new_status: status }
        });

        res.status(200).json({ message: `User status changed to ${status}`, user });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// เปลี่ยน Role พนักงาน
exports.changeRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { new_role } = req.body;

        if (!['System Admin', 'HR Officer', 'Employee'].includes(new_role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });

        // Admin เปลี่ยน Role ได้ แต่ตั้ง Supervisor ไม่ได้
        user.role = new_role;
        if (new_role === 'Employee') {
            user.is_supervisor = false;
        } else {
            user.is_supervisor = false;
        }

        await user.save();

        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'CHANGE_ROLE',
            target_user_id: user._id,
            details: { old_role: user.role, new_role }
        });

        res.status(200).json({ message: `Role changed to ${new_role}`, user: { email: user.email, role: user.role } });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ดู User ทั้งหมดในระบบ
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ role: 1, createdAt: -1 });
        res.status(200).json(users);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ดู Log ทั้งหมด (Admin เห็นได้แต่ไม่เห็น details)
exports.getLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find()
            .populate('user_id', 'first_name last_name email role')
            .populate('target_user_id', 'first_name last_name email role')
            .select('-details')
            .sort({ createdAt: -1 });
        res.status(200).json(logs);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// เปลี่ยน HR ประจำตัวให้ Employee
exports.changeHRInCharge = async (req, res) => {
    try {
        const { id } = req.params; // ID ของ Employee
        const { hr_id } = req.body; // ID ของ HR คนใหม่

        // เช็คกว่าคนที่ส่งมาเป็น HR ไหม
        const hrUser = await User.findById(hr_id);
        if (!hrUser || hrUser.role !== 'HR Officer') {
            return res.status(400).json({ message: "Target user is not a valid HR Officer" });
        }

        const employee = await User.findByIdAndUpdate(id, { hr_in_charge: hr_id }, { new: true });
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'CHANGE_HR_IN_CHARGE',
            target_user_id: employee._id,
            details: { new_hr_id: hr_id }
        });

        res.status(200).json({ message: "HR in charge updated successfully" });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};