const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const verifyToken = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/roles');

// ทุกเส้นทางของ Admin ต้องล็อกอินแล้ว (verifyToken) และเป็น Admin
router.post('/hr', verifyToken, isAdmin, adminController.createHR);
router.get('/users', verifyToken, isAdmin, adminController.getAllUsers);
router.get('/logs', verifyToken, isAdmin, adminController.getLogs);
router.patch('/users/:id/status', verifyToken, isAdmin, adminController.toggleStatus);
router.patch('/users/:id/role', verifyToken, isAdmin, adminController.changeRole);
router.patch('/users/:id/hr', verifyToken, isAdmin, adminController.changeHRInCharge);

module.exports = router;