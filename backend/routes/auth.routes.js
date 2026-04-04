const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const verifyToken = require('../middlewares/auth');

router.post('/login', authController.login);

// 2FA
router.post('/2fa/setup', authController.setup2FA);
router.post('/2fa/verify-setup', authController.verifySetup2FA);
router.post('/2fa/login', authController.login2FA);

// GitHub SSO
router.get('/github', authController.githubLogin);
router.get('/github/callback', authController.githubCallback);
router.get('/github/link/start', authController.githubLinkStart);

module.exports = router;