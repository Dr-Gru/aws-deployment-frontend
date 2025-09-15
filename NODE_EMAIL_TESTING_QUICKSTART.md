# Node.js Email Testing - Quick Start Guide

This guide helps you quickly set up and test email functionality using Node.js.

## 🚀 Quick Start (5 minutes)

### 1. Setup
```bash
# Install dependencies
npm install

# Setup email testing configuration
npm run setup:emails
```

### 2. Configure Environment Variables

The setup script will create `src/scripts/email-config.local.js`. Update it with your actual values:

```javascript
module.exports = {
  // Get these from your Supabase project dashboard
  SUPABASE_URL: 'https://your-project.supabase.co',
  SUPABASE_ANON_KEY: 'your-anon-key-here',
  
  // Get this from Resend dashboard
  RESEND_API_KEY: 're_your-api-key-here',
  
  // Test configuration (already set)
  TEST_EMAIL: 'pablocasso20@gmail.com',
  TEST_USER_NAME: 'Pablo Casso',
  TEST_BASE_URL: 'https://urembohub.com'
};
```

### 3. Test Emails

**Test all emails:**
```bash
npm run test:emails
```

**Test specific categories:**
```bash
# Test disputePending email
npm run test:emails:admin

# Test kycUpdate email  
npm run test:emails:onboarding

# Test authentication emails
npm run test:emails:auth
```

## 📧 What You'll Receive

After running the tests, check `pablocasso20@gmail.com` for:

- **Authentication:** 5 emails (welcome, verification, password reset, etc.)
- **Onboarding:** 5 emails (account created, profile approved/rejected, KYC updates, etc.)
- **Orders:** 4 emails (new order, accepted, shipped, delivered)
- **Bookings:** 3 emails (client confirmed, vendor confirmed, reminder)
- **Payments:** 2 emails (successful, failed)
- **Admin:** 2 emails (dispute pending, high value order)

**Total: 21+ test emails**

## 🔧 Troubleshooting

### "Template not found" error
- Make sure you're using the Node.js version: `npm run test:emails`
- Not the TypeScript version: `npm run test:emails:ts`

### "Missing dependencies" error
```bash
npm install @supabase/supabase-js resend
```

### "Invalid API key" error
- Check your `RESEND_API_KEY` in `email-config.local.js`
- Make sure it starts with `re_`

### Emails not received
- Check spam/junk folder
- Verify email address is correct
- Check Resend dashboard for delivery status

## 🎯 Your Specific Requests

### Test disputePending email:
```bash
npm run test:emails:admin
```

### Test kycUpdate email:
```bash
npm run test:emails:onboarding
```

## 📱 Browser Testing (Alternative)

If you prefer a visual interface:

1. Start dev server: `npm run dev`
2. Open: `http://localhost:8080/email-test.html`
3. Click buttons to test specific emails

## 🔍 Debug Mode

To see detailed logs:
```bash
DEBUG=email-service npm run test:emails
```

## 📊 Expected Output

```
🚀 Starting Node.js Email Testing Suite
📧 Test emails will be sent to: pablocasso20@gmail.com
============================================================

🔐 Testing Authentication Emails...
📧 Sending auth-welcome to pablocasso20@gmail.com...
✅ auth-welcome sent successfully: abc123
📧 Sending auth-verify-email to pablocasso20@gmail.com...
✅ auth-verify-email sent successfully: def456
...

🎉 All email tests completed successfully!
⏱️  Total time: 15.23 seconds
📧 Check your inbox at pablocasso20@gmail.com for all test emails
============================================================
```

That's it! You're ready to test all email functionality. 🎉
