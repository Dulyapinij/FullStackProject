const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employee.controller');
const verifyToken = require('../middlewares/auth');
const { isEmployee } = require('../middlewares/roles');
const validate = require('../middlewares/validate');
const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const getScheduleSchema = z.object({
    query: z.object({
        week_start: z.string().regex(dateRegex, "Invalid date format (YYYY-MM-DD)").optional().or(z.literal(''))
    })
});

const getTasksSchema = z.object({
    query: z.object({
        status: z.enum(['Ongoing', 'Completed']).optional().or(z.literal('')),
        all: z.string().optional()
    })
});

const completeTaskSchema = z.object({
    params: z.object({ 
        id: z.string().regex(objectIdRegex, "Invalid Task ID") 
    })
});

router.get('/schedule', verifyToken, isEmployee, validate(getScheduleSchema), employeeController.getSchedule);
router.get('/tasks', verifyToken, isEmployee, validate(getTasksSchema), employeeController.getTasks);
router.patch('/tasks/:id/complete', verifyToken, isEmployee, validate(completeTaskSchema), employeeController.completeTask);
router.get('/learning-materials', verifyToken, isEmployee, employeeController.getLearningMaterials);
router.get('/logs', verifyToken, isEmployee, employeeController.getMyLogs);

module.exports = router;