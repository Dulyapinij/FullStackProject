const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const verifyToken = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/roles');
const validate = require('../middlewares/validate');
const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const createHRSchema = z.object({
    body: z.object({
        first_name: z.string().min(1, "First name is required"),
        last_name: z.string().min(1, "Last name is required"),
        email: z.string().email("Invalid email format"),
        password: z.string().min(8, "Password must be at least 8 characters")
    })
});

const toggleStatusSchema = z.object({
    params: z.object({ id: z.string().regex(objectIdRegex, "Invalid User ID") }),
    body: z.object({ status: z.enum(['Active', 'Disabled']) })
});

const changeRoleSchema = z.object({
    params: z.object({ id: z.string().regex(objectIdRegex, "Invalid User ID") }),
    body: z.object({ new_role: z.enum(['System Admin', 'HR Officer', 'Employee']) })
});

const changeHRInChargeSchema = z.object({
    params: z.object({ id: z.string().regex(objectIdRegex, "Invalid Employee ID") }),
    body: z.object({ hr_id: z.string().regex(objectIdRegex, "Invalid HR ID") })
});

router.post('/hr', verifyToken, isAdmin, validate(createHRSchema), adminController.createHR);
router.get('/users', verifyToken, isAdmin, adminController.getAllUsers);
router.get('/logs', verifyToken, isAdmin, adminController.getLogs);
router.patch('/users/:id/status', verifyToken, isAdmin, validate(toggleStatusSchema), adminController.toggleStatus);
router.patch('/users/:id/role', verifyToken, isAdmin, validate(changeRoleSchema), adminController.changeRole);
router.patch('/users/:id/hr', verifyToken, isAdmin, validate(changeHRInChargeSchema), adminController.changeHRInCharge);

module.exports = router;