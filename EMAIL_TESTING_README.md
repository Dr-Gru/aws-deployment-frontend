# Email Testing Guide

This guide explains how to test all email functionality in the Urembo Hub application.

## 📧 Available Email Types

The system supports 6 main categories of emails:

### 1. Authentication Emails (5 types)
- **Welcome** - New user welcome email
- **Email Verification** - Account verification
- **Password Reset** - Password reset instructions
- **Password Changed** - Password change confirmation
- **Suspicious Login** - Security alert for unusual activity

### 2. Onboarding Emails (5 types)
- **Account Created** - Business account creation confirmation
- **Profile Approved** - Business profile approval notification
- **Profile Rejected** - Business profile rejection with reasons
- **Payment Missing** - Reminder to setup payment details
- **KYC Update** - KYC document verification status updates

### 3. Order Emails (7 types)
- **New Order** - New order notification for vendors
- **Order Accepted** - Order acceptance confirmation
- **Order Shipped** - Shipment notification with tracking
- **Order Delivered** - Delivery confirmation
- **Order Cancelled** - Cancellation notification
- **Refund Initiated** - Refund processing notification
- **Dispute Opened/Resolved** - Order dispute notifications

### 4. Booking Emails (8 types)
- **Booking Confirmed (Client)** - Service booking confirmation
- **Booking Confirmed (Vendor)** - New booking notification for vendors
- **Booking Reminder** - Appointment reminder
- **Booking Rescheduled** - Reschedule notification
- **Booking Cancelled** - Cancellation notification
- **Service Completed** - Service completion confirmation request
- **Delivery Confirmed** - Service delivery confirmation
- **Booking Dispute** - Booking dispute notifications

### 5. Payment Emails (8 types)
- **Payment Successful** - Payment success confirmation
- **Payment Failed** - Payment failure notification
- **Escrow Hold** - Payment escrow hold notification
- **Commission Deducted** - Commission deduction notification
- **Payout Initiated** - Payout processing notification
- **Payout Successful** - Payout completion notification
- **Payout Failed** - Payout failure notification
- **Refund Processed** - Refund completion notification

### 6. Admin Emails (6 types)
- **Dispute Pending** - New dispute requiring admin review
- **High-Value Order** - High-value order monitoring alert
- **Payout Batch** - Daily payout batch summary
- **Performance Alert** - System performance monitoring
- **Security Incident** - Security incident notification
- **New Business** - New business registration notification

## 🚀 How to Test Emails

### Method 1: Node.js Command Line (Recommended for Node.js users)

1. **Setup email testing:**
   ```bash
   npm run setup:emails
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run all email tests:**
   ```bash
   npm run test:emails
   ```

4. **Run specific category tests:**
   ```bash
   # Authentication emails
   npm run test:emails:auth
   
   # Onboarding emails (includes KYC)
   npm run test:emails:onboarding
   
   # Order emails
   npm run test:emails:orders
   
   # Booking emails
   npm run test:emails:bookings
   
   # Payment emails
   npm run test:emails:payments
   
   # Admin emails (includes disputePending)
   npm run test:emails:admin
   ```

### Method 2: Browser Dashboard

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Open the email testing dashboard:**
   ```
   http://localhost:8080/email-test.html
   ```

3. **Use the dashboard to:**
   - Test individual email categories
   - Test specific email types
   - Run all email tests at once
   - View real-time status updates

### Method 3: TypeScript/Deno (Alternative)

If you prefer using the TypeScript version with tsx:

```bash
# Test all emails
npm run test:emails:ts

# Test specific categories
npm run test:emails:ts:auth
npm run test:emails:ts:onboarding
npm run test:emails:ts:admin
# etc...
```

### Method 4: Browser Console

1. **Open your app in the browser**
2. **Open Developer Console (F12)**
3. **Import and use the test functions:**
   ```javascript
   // Import the email test runner
   import emailTests from '/src/scripts/email-test-runner.ts';
   
   // Test specific emails
   await emailTests.testDisputePending();
   await emailTests.testKycUpdate();
   
   // Test all emails in a category
   await emailTests.testAllAuthEmails();
   await emailTests.testAllOnboardingEmails();
   
   // Test everything
   await emailTests.runAllTests();
   ```

## ⚙️ Configuration

### Required Environment Variables

Make sure these are set in your Supabase Edge Functions:

```bash
RESEND_API_KEY=your_resend_api_key_here
```

### Test Email Configuration

All test emails are sent to: **pablocasso20@gmail.com**

To change the test email, edit the `TEST_EMAIL` constant in:
- `src/scripts/test-emails.ts`
- `src/scripts/email-test-runner.ts`

## 📋 Test Data

The test scripts use realistic sample data:

- **User Name:** Pablo Casso
- **Order ID:** ORD-2024-001
- **Booking ID:** BK-2024-001
- **Dispute ID:** DISP-2024-001
- **Transaction ID:** TXN-2024-001
- **Amounts:** $150.00 - $5000.00
- **Services:** Hair Styling & Makeup, Beauty Studio Pro
- **Dates:** Current date and future dates

## 🔍 Troubleshooting

### Common Issues

1. **"Email sending error"**
   - Check that RESEND_API_KEY is configured
   - Verify Supabase Edge Functions are deployed
   - Check network connectivity

2. **"Template not found"**
   - Ensure all template files are present
   - Check template imports in template-manager.ts

3. **"Missing required variables"**
   - Check that all required variables are provided
   - Review template metadata for required fields

4. **Emails not received**
   - Check spam/junk folder
   - Verify email address is correct
   - Check Resend dashboard for delivery status

### Debug Mode

Enable detailed logging by adding this to your browser console:
```javascript
localStorage.setItem('debug', 'email-service');
```

## 📊 Expected Results

When you run the tests, you should receive emails for:

- ✅ **Authentication:** 5 emails (welcome, verification, reset, changed, suspicious)
- ✅ **Onboarding:** 5 emails (created, approved, rejected, payment, kyc)
- ✅ **Orders:** 4 emails (new, accepted, shipped, delivered)
- ✅ **Bookings:** 3 emails (client confirmed, vendor confirmed, reminder)
- ✅ **Payments:** 2 emails (successful, failed)
- ✅ **Admin:** 2 emails (dispute pending, high value order)
- ✅ **Custom:** 4 additional emails (cancelled, refund, rescheduled, escrow)

**Total: 25+ test emails** will be sent to pablocasso20@gmail.com

## 🎯 Specific Tests You Requested

### Dispute Pending Email
```bash
npm run test:emails:admin
```
This will send the dispute pending email along with other admin emails.

### KYC Update Email
```bash
npm run test:emails:onboarding
```
This will send the KYC update email along with other onboarding emails.

### Individual Tests
You can also test these individually using the browser dashboard or console:
```javascript
await emailTests.testDisputePending();
await emailTests.testKycUpdate();
```

## 📝 Notes

- All emails use professional, branded templates
- Test data is realistic and representative
- Emails include proper HTML formatting and styling
- All emails are sent via Resend API through Supabase Edge Functions
- Test results are logged to console for debugging
- Each email includes relevant business context and action items

Happy testing! 🎉
