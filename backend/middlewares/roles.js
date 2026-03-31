const User = require('../models/user');

exports.isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.user_id);
        if (user && user.role === 'System Admin') {
            req.userData = user;
            return next();
        }
        return res.status(403).json({ message: "Access Denied: Require System Admin Role" });
    } catch (error) {
        return res.status(500).json({ message: "Unable to validate user role" });
    }
};

exports.isHR = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.user_id);
        if (user && user.role === 'HR Officer') {
            req.userData = user;
            return next();
        }
        return res.status(403).json({ message: "Access Denied: Require HR Officer Role" });
    } catch (error) {
        return res.status(500).json({ message: "Unable to validate user role" });
    }
};

exports.isSupervisor = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.user_id);
        // ต้องเป็น Employee และถูกให้เป็น Supervisor
        if (user && user.role === 'Employee' && user.is_supervisor === true) {
            req.userData = user;
            return next();
        }
        return res.status(403).json({ message: "Access Denied: Require Supervisor privileges" });
    } catch (error) {
        return res.status(500).json({ message: "Unable to validate user role" });
    }
};

exports.isEmployee = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.user_id);
        // Supervisor ก็มี role เป็น Employee
        if (user && user.role === 'Employee') {
            req.userData = user;
            return next();
        }
        return res.status(403).json({ message: "Access Denied: Require Employee Role" });
    } catch (error) {
        return res.status(500).json({ message: "Unable to validate user role" });
    }
};