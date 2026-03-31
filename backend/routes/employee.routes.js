const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employee.controller');
const verifyToken = require('../middlewares/auth');
const { isEmployee } = require('../middlewares/roles');

router.get('/schedule', verifyToken, isEmployee, employeeController.getSchedule);
router.get('/tasks', verifyToken, isEmployee, employeeController.getTasks);
router.patch('/tasks/:id/complete', verifyToken, isEmployee, employeeController.completeTask);
router.get('/learning-materials', verifyToken, isEmployee, employeeController.getLearningMaterials);
router.get('/logs', verifyToken, isEmployee, employeeController.getMyLogs);

module.exports = router;