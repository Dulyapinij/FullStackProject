const User = require('../models/user');
const AuditLog = require('../models/auditLog');
const LearningMaterial = require('../models/learningMaterial');
const bcrypt = require('bcryptjs');
const { validatePasswordLength, checkPwnedPassword } = require('../utils/passwordValidator');

// HR สร้าง Employee
exports.createEmployee = async (req, res) => {
    try {
        // เช็คว่า Input ทั้งหมดต้องมีค่า ไม่ว่าง
        const { first_name, last_name, email, password } = req.body;
        if (!(email && password && first_name && last_name)) {
            return res.status(400).json({ message: "All input is required" });
        }

        // เช็ค Password Length
        const lengthCheck = validatePasswordLength(password);
        if (!lengthCheck.valid) {
            return res.status(400).json({ message: lengthCheck.message });
        }

        // เช็ค Pwned Password
        const pwnedCheck = await checkPwnedPassword(password);
        if (!pwnedCheck.safe) {
            return res.status(400).json({ message: pwnedCheck.message });
        }

        // เช็ค email ซ้ำ
        const oldUser = await User.findOne({ email: email.toLowerCase() });
        if (oldUser) return res.status(409).json({ message: "User already exists" });

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        const employee = await User.create({
            first_name, last_name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'Employee',
            hr_in_charge: req.user.user_id // จับยัดเข้าใต้ HR ที่เป็นคนกดสร้างทันที
        });

        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'CREATE_EMPLOYEE',
            target_user_id: employee._id,
            details: { email: employee.email }
        });

        res.status(201).json({ message: "Employee created successfully", user: employee });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
};

// แต่งตั้ง/ถอน Supervisor
exports.toggleSupervisor = async (req, res) => {
    try {
        const { id } = req.params; // ID ของ Employee
        const { is_supervisor } = req.body;

        const employee = await User.findById(id);
        if (!employee || employee.role !== 'Employee') {
            return res.status(404).json({ message: "Employee not found or Invalid Role" });
        }

        employee.is_supervisor = is_supervisor;
        await employee.save();

        await AuditLog.create({
            user_id: req.user.user_id,
            action: is_supervisor ? 'APPOINT_SUPERVISOR' : 'REVOKE_SUPERVISOR',
            target_user_id: employee._id,
            details: { is_supervisor }
        });

        res.status(200).json({ message: `Supervisor status updated to ${is_supervisor}`, user: employee });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// เปิด/ปิด บัญชี Employee ที่ตนดูแลอยู่เท่านั้น
exports.toggleEmployeeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['Active', 'Disabled'].includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const employee = await User.findById(id);
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        // เช็คว่า Employee คนนี้ HR คนที่กด เป็นคนดูแลอยู่หรือไม่
        if (employee.hr_in_charge.toString() !== req.user.user_id) {
            return res.status(403).json({ message: "Access Denied: You are not in charge of this employee" });
        }

        employee.status = status;
        await employee.save();

        await AuditLog.create({
            user_id: req.user.user_id,
            action: status === 'Active' ? 'ENABLE_EMPLOYEE' : 'DISABLE_EMPLOYEE',
            target_user_id: employee._id,
            details: { new_status: status }
        });

        res.status(200).json({ message: `Employee status changed to ${status}`, user: employee });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// HR ดู Log การทำงานของตัวเอง และ พนักงานของตน
exports.getLogs = async (req, res) => {
    try {
        // หา ID ของพนักงานทั้งหมดที่ HR คนนี้ดูแลอยู่
        const employees = await User.find({ hr_in_charge: req.user.user_id }).select('_id');
        const employeeIds = employees.map(emp => emp._id);

        // ดึง Log ที่ HR คนนี้ทำเองและ Log ที่พนักงานของตนเป็นคนทำ
        const logs = await AuditLog.find({
            $or: [
                { user_id: req.user.user_id },
                { user_id: { $in: employeeIds } }
            ]
        }).populate('user_id', 'first_name last_name email').sort({ createdAt: -1 });

        res.status(200).json(logs);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ดู Employee ทั้งหมดที่ HR คนนี้ดูแล
exports.getEmployees = async (req, res) => {
    try {
        const employees = await User.find({ hr_in_charge: req.user.user_id })
            .select('-password')
            .sort({ is_supervisor: -1, first_name: 1 });
        res.status(200).json(employees);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ดูเอกสารการเรียนรู้ทั้งหมด
exports.getLearningMaterials = async (req, res) => {
    try {
        const materials = await LearningMaterial.find()
            .populate('created_by', 'first_name last_name')
            .sort({ createdAt: -1 });
        res.status(200).json(materials);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ลบเอกสารการเรียนรู้
exports.deleteLearningMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        const material = await LearningMaterial.findById(id);
        if (!material) return res.status(404).json({ message: "Material not found" });

        await LearningMaterial.findByIdAndDelete(id);

        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'DELETE_LEARNING_MATERIAL',
            details: { material_title: material.title }
        });

        res.status(200).json({ message: "Learning material deleted" });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// เพิ่มเอกสารการเรียนรู้
exports.addLearningMaterial = async (req, res) => {
    try {
        const { title, description, document_url } = req.body;
        if (!title || !document_url) {
            return res.status(400).json({ message: "Title and document_url are required" });
        }

        if (!document_url.startsWith('http://') && !document_url.startsWith('https://')) {
            return res.status(400).json({ message: "document_url must start with http:// or https://" });
        }

        const material = await LearningMaterial.create({
            title, description, document_url,
            created_by: req.user.user_id
        });

        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'ADD_LEARNING_MATERIAL',
            details: { material_title: title }
        });

        res.status(201).json({ message: "Learning material added", material });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};