const express = require('express');
const router = express.Router();
const supervisorController = require('../controllers/supervisor.controller');
const verifyToken = require('../middlewares/auth');
const { isSupervisor } = require('../middlewares/roles');

// ทุกเส้นทางต้องล็อกอิน (verifyToken) และเป็น Supervisor
router.get('/employees', verifyToken, isSupervisor, supervisorController.getAssignableEmployees);
router.post('/tasks', verifyToken, isSupervisor, supervisorController.createTask);
router.post('/schedule', verifyToken, isSupervisor, supervisorController.manageSchedule);

module.exports = router;