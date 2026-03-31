exports.isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'System Admin') {
        return next();
    }
    return res.status(403).send("Access Denied: Requires System Admin role");
};

exports.isHR = (req, res, next) => {
    if (req.user && req.user.role === 'HR Officer') {
        return next();
    }
    return res.status(403).send("Access Denied: Requires HR Officer role");
};

exports.isEmployee = (req, res, next) => {
    if (req.user && req.user.role === 'Employee') {
        return next();
    }
    return res.status(403).send("Access Denied: Requires Employee role");
};