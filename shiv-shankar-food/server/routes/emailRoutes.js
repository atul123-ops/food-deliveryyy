const express = require('express');
const { sendWelcome } = require('../controllers/emailController');

const router = express.Router();

/**
 * POST /api/email/welcome
 * Send welcome email to new users after Firebase signup.
 */
router.post('/welcome', sendWelcome);

module.exports = router;
