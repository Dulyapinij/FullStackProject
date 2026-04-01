const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hr.controller');
const verifyToken = require('../middlewares/auth');
const { isHR } = require('../middlewares/roles');

// ทุกเส้นทางของ HR ต้องล็อกอินแล้ว (verifyToken) และเป็น HR
router.post('/employee', verifyToken, isHR, hrController.createEmployee);
router.get('/employees', verifyToken, isHR, hrController.getEmployees);
router.patch('/employee/:id/supervisor', verifyToken, isHR, hrController.toggleSupervisor);
router.patch('/employee/:id/status', verifyToken, isHR, hrController.toggleEmployeeStatus);
router.get('/logs', verifyToken, isHR, hrController.getLogs);
router.get('/learning-materials', verifyToken, isHR, hrController.getLearningMaterials);
router.post('/learning-materials', verifyToken, isHR, hrController.addLearningMaterial);
router.delete('/learning-materials/:id', verifyToken, isHR, hrController.deleteLearningMaterial);

module.exports = router;