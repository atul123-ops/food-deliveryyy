const { sendWelcomeEmail } = require('../services/emailService');

/**
 * POST /api/email/welcome
 * Send welcome email to new users.
 */
const sendWelcome = async (req, res, next) => {
  try {
    const { email, name } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    await sendWelcomeEmail({ to: email, name: name || 'there' });

    res.json({ success: true, message: 'Welcome email sent' });
  } catch (err) {
    console.error('[Email Controller] Welcome email failed:', err.message);
    next(err);
  }
};

module.exports = { sendWelcome };
