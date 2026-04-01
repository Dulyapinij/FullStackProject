const User = require('../models/user');
const Task = require('../models/task');
const Schedule = require('../models/schedule');
const AuditLog = require('../models/auditLog');
const LearningMaterial = require('../models/learningMaterial');

// ดูตารางงานทุกคน (รับ week_start เป็น YYYY-MM-DD)
exports.getSchedule = async (req, res) => {
    try {
        const { week_start } = req.query;

        const startOfWeek = week_start ? new Date(week_start) : new Date();
        startOfWeek.setHours(0, 0, 0, 0);
        // ถ้าไม่ส่ง week_start มา ให้ใช้วันจันทร์ของสัปดาห์ปัจจุบัน
        if (!week_start) {
            const day = startOfWeek.getDay() || 7;
            startOfWeek.setDate(startOfWeek.getDate() - day + 1);
        }

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        // ดึง schedule ทุกคนในช่วงสัปดาห์นั้น
        const schedules = await Schedule.find({
            work_date: { $gte: startOfWeek, $lte: endOfWeek }
        })
        .populate('employee_id', 'first_name last_name is_supervisor')
        .sort({ work_date: 1 });

        res.status(200).json(schedules);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ดูงานที่ได้รับมอบหมาย
exports.getTasks = async (req, res) => {
    try {
        const { status } = req.query; // รับ Query ดูสถานะ
        
        // หางานที่ assignees มี ID ของฉันอยู่
        let filter = { assignees: req.user.user_id };
        if (status) {
            filter.status = status; // กรองเฉพาะ Ongoing หรือ Completed
        }

        const tasks = await Task.find(filter)
            .populate('assigned_by', 'first_name last_name') // ดึงชื่อคนสั่งงานมาโชว์ด้วย
            .sort({ deadline: 1 });

        res.status(200).json(tasks);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// กดเสร็จสิ้นการทำงาน
exports.completeTask = async (req, res) => {
    try {
        const { id } = req.params; // ID ของงาน

        const task = await Task.findById(id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        // ตรวจสอบว่าพนักงานคนนี้ได้รับมอบหมายงานนี้จริงๆ ไหม
        if (!task.assignees.includes(req.user.user_id)) {
            return res.status(403).json({ message: "Access Denied: You are not assigned to this task" });
        }

        if (task.status === 'Completed') {
            return res.status(400).json({ message: "Task is already completed" });
        }

        // อัปเดตสถานะงาน
        task.status = 'Completed';
        await task.save();

        // บันทึก Log
        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'COMPLETE_TASK',
            details: { task_id: task._id, title: task.title }
        });

        res.status(200).json({ message: "Task marked as completed", task });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// ดูเอกสารการเรียนรู้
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

// ดู Log ของตัวเอง
exports.getMyLogs = async (req, res) => {
    try {
        // ดึง Log ที่ตัวเองเป็นคนทำหรือถูกกระทำ
        const logs = await AuditLog.find({
            $or: [
                { user_id: req.user.user_id },
                { target_user_id: req.user.user_id }
            ]
        }).sort({ createdAt: -1 });

        res.status(200).json(logs);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};