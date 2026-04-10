const express = require('express');
const router = express.Router();
const supervisorController = require('../controllers/supervisor.controller');
const verifyToken = require('../middlewares/auth');
const { isSupervisor } = require('../middlewares/roles');
const validate = require('../middlewares/validate');
const { z } = require('zod');

const scheduleSchema = z.object({
  body: z.object({
    employee_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Employee ID"),
    work_date: z.string().datetime() || z.string().date(),
    is_working: z.boolean()
  })
});

router.get('/employees', verifyToken, isSupervisor, supervisorController.getAssignableEmployees);
router.post('/tasks', verifyToken, isSupervisor, supervisorController.createTask);
router.post('/schedule', verifyToken, isSupervisor, validate(scheduleSchema), supervisorController.manageSchedule);

module.exports = router;