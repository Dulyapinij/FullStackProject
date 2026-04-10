require('dotenv').config();
require('./config/database').connect();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const { doubleCsrf } = require('csrf-csrf');

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const hrRoutes = require('./routes/hr.routes');
const supervisorRoutes = require('./routes/supervisor.routes');
const employeeRoutes = require('./routes/employee.routes');

const app = express();
app.disable('x-powered-by');

app.use(cors({ 
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser()); // อ่าน HttpOnly Cookies

const { doubleCsrfProtection, generateToken } = doubleCsrf({
    getSecret: () => {
        if (!process.env.CSRF_SECRET) {
            throw new Error("CSRF_SECRET is missing in environment variables");
        }
        return process.env.CSRF_SECRET;
    },
    cookieName: "x-csrf-token",
    cookieOptions: {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production"
    },
    getTokenFromRequest: (req) => req.headers["x-csrf-token"]
});

app.get('/api/csrf-token', (req, res) => {
    res.json({ csrfToken: generateToken(req, res) });
});

app.use(doubleCsrfProtection);

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    message: { message: 'Too many login attempts, please try again after 15 minutes.' },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/supervisor', supervisorRoutes);
app.use('/api/employee', employeeRoutes);

module.exports = app;