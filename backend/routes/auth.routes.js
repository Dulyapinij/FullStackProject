const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');const rateLimit = require('express-rate-limit');
const validate = require('../middlewares/validate');
const { z } = require('zod');
const { loginLimit } = require('../middleware/rateLimit');

const twoFaLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, max: 5, message: { message: 'Too many 2FA attempts' }
});

const loginSchema = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string()
    })
});
const otpSchema = z.object({
    body: z.object({
        tempToken: z.string(),
        code: z.string().length(6)
    })
});

router.post('/login', loginLimit, validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', authController.refreshToken);

router.post('/2fa/setup', authController.setup2FA);
router.post('/2fa/verify-setup', twoFaLimiter, validate(otpSchema), authController.verifySetup2FA);
router.post('/2fa/login', loginLimit, twoFaLimiter, validate(otpSchema), authController.login2FA);

router.get('/github', authController.githubLogin);
router.get('/github/callback', authController.githubCallback);

module.exports = router;