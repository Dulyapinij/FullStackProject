const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hr.controller');
const verifyToken = require('../middlewares/auth');
const { isHR } = require('../middlewares/roles');
const validate = require('../middlewares/validate');
const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const createEmployeeSchema = z.object({
    body: z.object({
        first_name: z.string().min(1, "First name is required"),
        last_name: z.string().min(1, "Last name is required"),
        email: z.string().email("Invalid email format"),
        password: z.string().min(8, "Password must be at least 8 characters")
    })
});

const toggleSupervisorSchema = z.object({
    params: z.object({ id: z.string().regex(objectIdRegex, "Invalid Employee ID") }),
    body: z.object({ is_supervisor: z.boolean() })
});

const toggleEmployeeStatusSchema = z.object({
    params: z.object({ id: z.string().regex(objectIdRegex, "Invalid Employee ID") }),
    body: z.object({ status: z.enum(['Active', 'Disabled']) })
});

const addLearningMaterialSchema = z.object({
    body: z.object({
        title: z.string().min(1, "Title is required"),
        description: z.string().optional(),
        document_url: z.string().url("Must be a valid URL starting with http:// or https://") 
    })
});

const deleteLearningMaterialSchema = z.object({
    params: z.object({ id: z.string().regex(objectIdRegex, "Invalid Material ID") })
});

router.post('/employee', verifyToken, isHR, validate(createEmployeeSchema), hrController.createEmployee);
router.get('/employees', verifyToken, isHR, hrController.getEmployees);
router.patch('/employee/:id/supervisor', verifyToken, isHR, validate(toggleSupervisorSchema), hrController.toggleSupervisor);
router.patch('/employee/:id/status', verifyToken, isHR, validate(toggleEmployeeStatusSchema), hrController.toggleEmployeeStatus);
router.get('/logs', verifyToken, isHR, hrController.getLogs);
router.get('/learning-materials', verifyToken, isHR, hrController.getLearningMaterials);
router.post('/learning-materials', verifyToken, isHR, validate(addLearningMaterialSchema), hrController.addLearningMaterial);
router.delete('/learning-materials/:id', verifyToken, isHR, validate(deleteLearningMaterialSchema), hrController.deleteLearningMaterial);

module.exports = router;