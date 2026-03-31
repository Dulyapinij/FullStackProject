require('dotenv').config();
require('./config/database').connect();

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const hrRoutes = require('./routes/hr.routes');
const supervisorRoutes = require('./routes/supervisor.routes');
const employeeRoutes = require('./routes/employee.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/supervisor', supervisorRoutes);
app.use('/api/employee', employeeRoutes);

module.exports = app;