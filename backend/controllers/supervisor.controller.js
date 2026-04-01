const User = require('../models/user');
const Task = require('../models/task');
const Schedule = require('../models/schedule');
const AuditLog = require('../models/auditLog');

// ดูรายชื่อ Employee ที่ Supervisor สามารถมอบหมายงานได้
exports.getAssignableEmployees = async (req, res) => {
    try {
        // หา Supervisor คนนี้ว่าอยู่ใต้ HR ไหน
        const supervisor = await User.findById(req.user.user_id).select('hr_in_charge');
        if (!supervisor) return res.status(404).json({ message: "Supervisor not found" });

        // ดึง Employee ทั้งหมดที่อยู่ใต้ HR เดียวกัน (รวมตัวเอง แต่ไม่รวม Supervisor อื่น)
        const employees = await User.find({
            hr_in_charge: supervisor.hr_in_charge,
            $or: [
                { is_supervisor: false },
                { _id: req.user.user_id }
            ]
        }).select('-password').sort({ first_name: 1 });

        res.status(200).json(employees);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// สร้างและมอบหมายงาน
exports.createTask = async (req, res) => {
    try {
        const { title, description, assignees, deadline } = req.body;
        // assignees คือ Array ของ ID พนักงาน

        if (!title || !assignees || assignees.length === 0 || !deadline) {
            return res.status(400).json({ message: "Title, assignees, and deadline are required" });
        }

        // ตรวจสอบรายชื่อคนรับงาน
        for (let empId of assignees) {
            const emp = await User.findById(empId);
            if (!emp) return res.status(404).json({ message: `User ID ${empId} not found` });
            
            // มอบหมาย Supervisor คนอื่นไม่ได้ แต่มอบให้ตัวเองได้
            if (emp.is_supervisor && emp._id.toString() !== req.user.user_id) {
                return res.status(403).json({ message: `Cannot assign task to another Supervisor: ${emp.email}` });
            }
        }

        // สร้างงาน
        const task = await Task.create({
            title, description, assignees, deadline,
            assigned_by: req.user.user_id
        });

        // บันทึก Log
        await AuditLog.create({
            user_id: req.user.user_id,
            action: 'CREATE_TASK',
            details: { task_id: task._id, title, assignees_count: assignees.length }
        });

        res.status(201).json({ message: "Task created and assigned successfully", task });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

// Supervisor จัดตารางงาน
exports.manageSchedule = async (req, res) => {
    try {
        const { employee_id, work_date, is_working } = req.body; 
        // is_working: true = ให้เข้างาน, false = ยกเลิกกะ

        const targetDate = new Date(work_date);
        const today = new Date();
        
        // ต้องแก้ไขล่วงหน้า 3 วัน
        today.setHours(0,0,0,0);
        const dateToCheck = new Date(targetDate);
        dateToCheck.setHours(0,0,0,0);
        
        const diffTime = dateToCheck - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 3) {
            return res.status(400).json({ message: "Schedule must be modified at least 3 days in advance" });
        }

        // ตรวจสอบสิทธิ์คนถูกจัดตาราง
        const emp = await User.findById(employee_id);
        if (!emp) return res.status(404).json({ message: "Employee not found" });
        if (emp.is_supervisor && emp._id.toString() !== req.user.user_id) {
            return res.status(403).json({ message: "Cannot manage schedule for another Supervisor" });
        }

        if (is_working) {
            // โควต้า 5 วันต่อสัปดาห์
            // หาวันจันทร์และวันอาทิตย์ของสัปดาห์นั้น
            const dayOfWeek = targetDate.getDay() || 7;
            const startOfWeek = new Date(targetDate);
            startOfWeek.setDate(targetDate.getDate() - dayOfWeek + 1);
            startOfWeek.setHours(0,0,0,0);
            
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            endOfWeek.setHours(23,59,59,999);

            const daysCount = await Schedule.countDocuments({
                employee_id,
                work_date: { $gte: startOfWeek, $lte: endOfWeek }
            });

            if (daysCount >= 5) {
                return res.status(400).json({ message: "Employee has reached the maximum quota of 5 days for this week" });
            }

            // ถ้าผ่านทุกกฎ ให้บันทึกตารางลง DB
            await Schedule.findOneAndUpdate(
                { employee_id, work_date: dateToCheck }, // หาว่ามีหรือยัง
                { assigned_by: req.user.user_id }, // ถ้ามีอัปเดตคนสั่ง
                { upsert: true, new: true } // ถ้าไม่มีให้สร้างใหม่
            );
        } else {
            // ขอลบตารางงาน
            await Schedule.findOneAndDelete({ employee_id, work_date: dateToCheck });
        }

        // บันทึก Log การแก้ไขตารางงาน
        await AuditLog.create({
            user_id: req.user.user_id,
            action: is_working ? 'ASSIGN_SCHEDULE' : 'REMOVE_SCHEDULE',
            target_user_id: employee_id,
            details: { work_date: dateToCheck.toISOString().split('T')[0] }
        });

        res.status(200).json({ message: `Schedule ${is_working ? 'assigned' : 'removed'} successfully` });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};