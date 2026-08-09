# Email System Quick Start Guide

## Setup (5 minutes)

### 1. Get Gmail App Password
1. Go to your Google Account: https://myaccount.google.com
2. Enable 2-Factor Authentication (if not already enabled)
3. Go to App Passwords: https://myaccount.google.com/apppasswords
4. Select "Mail" and "Other (Custom name)"
5. Name it "Shiv Shankar Food"
6. Copy the 16-character password (no spaces)

### 2. Configure Server
Edit `server/.env`:
```env
GMAIL_USER=shivshankarfood1900@gmail.com
GMAIL_APP_PASSWORD=cfey imlo silb qcob
FRONTEND_URL=http://localhost:5173
```

### 3. Start Server
```bash
cd server
npm start
```

### 4. Start Frontend
```bash
cd shiv-shankar-food
npm run dev
```

## Test Welcome Email

### Method 1: Email/Password Signup
1. Open http://localhost:5173/register
2. Fill in the form with a real email address
3. Click "Create Account"
4. Check your email inbox (and spam folder)
5. You should receive a welcome email

### Method 2: Google Signup
1. Open http://localhost:5173/register
2. Click "Continue with Google"
3. Sign in with a **NEW** Google account (one you haven't used before)
4. Check your email inbox
5. You should receive a welcome email

### Method 3: Repeat Login (Should NOT Send Email)
1. Sign out from the app
2. Sign in again with the same account
3. No welcome email should be sent (this confirms it only sends once)

## Test Order Confirmation Email

1. Sign in to the app
2. Browse menu and add items to cart
3. Go to checkout
4. Fill in delivery details
5. Complete payment with PayPal (use sandbox for testing)
6. After successful payment, check your email
7. You should receive an order confirmation email

## Troubleshooting

### "Email not sending"
**Check server logs:**
```bash
cd server
npm start
```
Look for lines like:
- `[EMAIL] Welcome email sent to user@example.com: <message-id>`
- `[EMAIL] Order confirmation sent to user@example.com: <message-id>`

**Common issues:**
- Gmail credentials not set in `.env`
- App password has spaces (remove them)
- Gmail account doesn't have 2FA enabled
- Wrong Gmail username or password

### "Preview mode" in logs
If you see:
```
[WELCOME EMAIL PREVIEW - No SMTP configured]
```

This means SMTP is not configured. Check:
1. `server/.env` has `GMAIL_USER` and `GMAIL_APP_PASSWORD`
2. Values are not the default `your_gmail@gmail.com`
3. Server was restarted after adding credentials

### "Welcome email sent multiple times"
This shouldn't happen. If it does:
1. Check browser console for duplicate API calls
2. Verify `isNewUser` flag is being checked in code
3. Clear browser cache and try again

### "Order email not received"
1. Check that order was created successfully
2. Verify `userEmail` was sent in the order request
3. Check server logs for email errors
4. Check spam folder

## Email Preview (Without SMTP)

If you want to test without setting up Gmail:
1. Don't configure `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env`
2. The system will log email previews to console
3. Check server terminal for email content

Example output:
```
[WELCOME EMAIL PREVIEW - No SMTP configured]

WELCOME TO SHIV SHANKAR CHINESE FOOD! 🐉
========================================

Hi John Doe,

Thank you for joining Shiv Shankar Chinese Food!
...
```

## API Testing with Postman/cURL

### Test Welcome Email Endpoint
```bash
curl -X POST http://localhost:5000/api/email/welcome \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'
```

Expected response:
```json
{
  "success": true,
  "message": "Welcome email sent"
}
```

## Production Deployment

### Environment Variables
Set these in your production environment:
```env
GMAIL_USER=your_production_gmail@gmail.com
GMAIL_APP_PASSWORD=your_production_app_password
FRONTEND_URL=https://your-domain.com
```

### Alternative Email Services
For production, consider:
- **SendGrid** - Better deliverability, analytics
- **Mailgun** - Reliable, good for transactional emails
- **AWS SES** - Cost-effective, scalable
- **Postmark** - Fast, reliable transactional emails

## Email Content Customization

### Update Welcome Email
Edit `server/services/emailService.js` → `sendWelcomeEmail` function

### Update Order Confirmation
Edit `server/services/emailService.js` → `sendOrderConfirmation` function

### Add New Email Types
1. Add function to `emailService.js`
2. Add controller to `emailController.js`
3. Add route to `emailRoutes.js`
4. Call from frontend when needed

## Support

If you encounter issues:
1. Check server logs for errors
2. Verify Gmail credentials are correct
3. Test with preview mode first
4. Check spam folder for emails
5. Review `TRANSACTIONAL_EMAIL_IMPLEMENTATION.md` for detailed docs

## Quick Checklist

- [ ] Gmail 2FA enabled
- [ ] App password generated
- [ ] `server/.env` configured
- [ ] Server restarted
- [ ] Frontend running
- [ ] Test welcome email (new signup)
- [ ] Test no email (repeat login)
- [ ] Test order confirmation
- [ ] Check spam folder
- [ ] Review server logs

**Status:** Ready to send emails! 📧🚀
