require('dotenv').config();
require('./config/database').connect();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const hrRoutes = require('./routes/hr.routes');
const supervisorRoutes = require('./routes/supervisor.routes');
const employeeRoutes = require('./routes/employee.routes');

const app = express();
app.disable('x-powered-by');
app.use(cors({ 
    origin: 'http://localhost:5173',
    credentials: true
}))
app.use(express.json());

// Rate limiting: นับเฉพาะ login fail, จำกัด 5 ครั้ง / 15 นาที / ต่อ IP
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    message: { message: 'Too many login attempts, please try again after 15 minutes.' },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(cookieParser());
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/2fa/login', loginLimiter);
app.use('/api/auth/2fa/verify-setup', loginLimiter)
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/supervisor', supervisorRoutes);
app.use('/api/employee', employeeRoutes);

module.exports = app;