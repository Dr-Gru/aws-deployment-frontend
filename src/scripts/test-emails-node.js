/**
 * Node.js Email Testing Script
 * 
 * This script tests all available email templates by sending test emails
 * to pablocasso20@gmail.com for verification.
 * 
 * Run with: node src/scripts/test-emails-node.js
 */

const { createClient } = require('@supabase/supabase-js');
const { Resend } = require('resend');
const config = require('./email-config');

// Configuration
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_ANON_KEY = config.SUPABASE_ANON_KEY;
const RESEND_API_KEY = config.RESEND_API_KEY;

const TEST_EMAIL = config.TEST_EMAIL;
const TEST_USER_NAME = config.TEST_USER_NAME;
const TEST_BASE_URL = config.TEST_BASE_URL;

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Initialize Resend
const resend = new Resend(RESEND_API_KEY);

// Email templates (simplified versions)
const emailTemplates = {
  'auth-welcome': (vars) => ({
    subject: 'Welcome to Urembo Hub!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Welcome to Urembo Hub, ${vars.user_name}!</h1>
        <p>Thank you for joining our beauty marketplace. We're excited to have you on board!</p>
        <p>Get started by exploring our services and products.</p>
        <a href="${vars.base_url}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Get Started</a>
      </div>
    `
  }),
  
  'auth-verify-email': (vars) => ({
    subject: 'Verify Your Email Address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Verify Your Email</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Please click the button below to verify your email address:</p>
        <a href="${vars.verification_url}" style="background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a>
      </div>
    `
  }),
  
  'auth-password-reset': (vars) => ({
    subject: 'Reset Your Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Reset Your Password</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Click the button below to reset your password:</p>
        <a href="${vars.reset_password_url}" style="background: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
      </div>
    `
  }),
  
  'auth-password-changed': (vars) => ({
    subject: 'Password Changed Successfully',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Password Changed</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your password has been successfully changed.</p>
        <p>If you didn't make this change, please contact support immediately.</p>
      </div>
    `
  }),
  
  'auth-suspicious-login': (vars) => ({
    subject: 'Security Alert: Unusual Login Activity',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #dc3545;">Security Alert</h1>
        <p>Hi ${vars.user_name},</p>
        <p>We detected unusual login activity on your account:</p>
        <ul>
          <li>IP Address: ${vars.login_ip}</li>
          <li>Location: ${vars.login_location || 'Unknown'}</li>
        </ul>
        <p>If this wasn't you, please secure your account immediately.</p>
      </div>
    `
  }),
  
  'onboarding-account-created': (vars) => ({
    subject: 'Account Created Successfully',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Account Created</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your business account has been created successfully!</p>
        <p>Complete your profile to start accepting bookings and orders.</p>
      </div>
    `
  }),
  
  'onboarding-profile-approved': (vars) => ({
    subject: 'Congratulations! Your Profile is Approved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #28a745;">Profile Approved!</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Great news! Your business profile has been approved.</p>
        <p>You can now start accepting bookings and orders from customers.</p>
      </div>
    `
  }),
  
  'onboarding-profile-rejected': (vars) => ({
    subject: 'Profile Review Update Required',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #dc3545;">Profile Update Required</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your profile needs some updates before approval:</p>
        <p><strong>Reason:</strong> ${vars.rejection_reason}</p>
        <p>Please update your profile and resubmit for review.</p>
      </div>
    `
  }),
  
  'onboarding-payment-missing': (vars) => ({
    subject: 'Payment Setup Required',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ffc107;">Payment Setup Required</h1>
        <p>Hi ${vars.user_name},</p>
        <p>To start receiving payments, please set up your payment details.</p>
        <a href="${vars.payment_setup_url || TEST_BASE_URL + '/setup-payment'}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Setup Payment</a>
      </div>
    `
  }),
  
  'onboarding-kyc-update': (vars) => ({
    subject: 'KYC Documents Status Update',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">KYC Status Update</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your KYC documents have been reviewed:</p>
        <p><strong>Status:</strong> ${vars.kyc_status}</p>
        ${vars.rejection_reason ? `<p><strong>Note:</strong> ${vars.rejection_reason}</p>` : ''}
      </div>
    `
  }),
  
  'order-new-placed': (vars) => ({
    subject: 'New Order Received',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">New Order Received</h1>
        <p>Hi ${vars.user_name},</p>
        <p>You have received a new order:</p>
        <ul>
          <li>Order ID: ${vars.order_id}</li>
          <li>Order Number: ${vars.order_number}</li>
          <li>Total: ${vars.order_total}</li>
          <li>Date: ${vars.order_date}</li>
        </ul>
      </div>
    `
  }),
  
  'order-accepted': (vars) => ({
    subject: 'Order Confirmed',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #28a745;">Order Confirmed</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your order has been accepted and confirmed:</p>
        <ul>
          <li>Order ID: ${vars.order_id}</li>
          <li>Order Number: ${vars.order_number}</li>
          <li>Total: ${vars.order_total}</li>
        </ul>
      </div>
    `
  }),
  
  'order-shipped': (vars) => ({
    subject: 'Order Shipped',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #007bff;">Order Shipped</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your order has been shipped:</p>
        <ul>
          <li>Order ID: ${vars.order_id}</li>
          <li>Tracking Number: ${vars.tracking_number || 'N/A'}</li>
        </ul>
      </div>
    `
  }),
  
  'order-delivered': (vars) => ({
    subject: 'Order Delivered',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #28a745;">Order Delivered</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your order has been delivered:</p>
        <ul>
          <li>Order ID: ${vars.order_id}</li>
        </ul>
        <p>Thank you for your business!</p>
      </div>
    `
  }),
  
  'booking-confirmed-client': (vars) => ({
    subject: 'Booking Confirmed',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #28a745;">Booking Confirmed</h1>
        <p>Hi ${vars.client_name},</p>
        <p>Your booking has been confirmed:</p>
        <ul>
          <li>Service: ${vars.service_name}</li>
          <li>Vendor: ${vars.vendor_name}</li>
          <li>Date: ${vars.appointment_date}</li>
          <li>Time: ${vars.appointment_time}</li>
          <li>Amount: ${vars.booking_amount}</li>
        </ul>
      </div>
    `
  }),
  
  'booking-confirmed-vendor': (vars) => ({
    subject: 'New Booking Received',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">New Booking Received</h1>
        <p>Hi ${vars.vendor_name},</p>
        <p>You have received a new booking:</p>
        <ul>
          <li>Service: ${vars.service_name}</li>
          <li>Client: ${vars.client_name}</li>
          <li>Date: ${vars.appointment_date}</li>
          <li>Time: ${vars.appointment_time}</li>
          <li>Amount: ${vars.booking_amount}</li>
        </ul>
      </div>
    `
  }),
  
  'booking-reminder': (vars) => ({
    subject: 'Appointment Reminder',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ffc107;">Appointment Reminder</h1>
        <p>Hi ${vars.client_name},</p>
        <p>This is a reminder for your upcoming appointment:</p>
        <ul>
          <li>Service: ${vars.service_name}</li>
          <li>Vendor: ${vars.vendor_name}</li>
          <li>Date: ${vars.appointment_date}</li>
          <li>Time: ${vars.appointment_time}</li>
        </ul>
      </div>
    `
  }),
  
  'payment-successful': (vars) => ({
    subject: 'Payment Successful',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #28a745;">Payment Successful</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your payment has been processed successfully:</p>
        <ul>
          <li>Amount: ${vars.payment_amount}</li>
          <li>Currency: ${vars.payment_currency}</li>
          <li>Method: ${vars.payment_method}</li>
          <li>Transaction ID: ${vars.transaction_id}</li>
        </ul>
      </div>
    `
  }),
  
  'payment-failed': (vars) => ({
    subject: 'Payment Failed',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #dc3545;">Payment Failed</h1>
        <p>Hi ${vars.user_name},</p>
        <p>Your payment could not be processed:</p>
        <ul>
          <li>Amount: ${vars.payment_amount}</li>
          <li>Currency: ${vars.payment_currency}</li>
          <li>Method: ${vars.payment_method}</li>
          <li>Transaction ID: ${vars.transaction_id}</li>
        </ul>
        <p>Please try again or use a different payment method.</p>
      </div>
    `
  }),
  
  'admin-dispute-pending': (vars) => ({
    subject: 'New Dispute Requires Review',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #dc3545;">New Dispute Alert</h1>
        <p>A new dispute requires your attention:</p>
        <ul>
          <li>Dispute ID: ${vars.dispute_id}</li>
          <li>Type: ${vars.alert_type}</li>
          <li>Description: ${vars.alert_description}</li>
          <li>Order ID: ${vars.order_id}</li>
          <li>Amount: ${vars.payment_amount}</li>
        </ul>
        <p>Please review and take appropriate action.</p>
      </div>
    `
  }),
  
  'admin-high-value-order': (vars) => ({
    subject: 'High-Value Order Alert',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ffc107;">High-Value Order Alert</h1>
        <p>A high-value order has been placed:</p>
        <ul>
          <li>Order ID: ${vars.order_id}</li>
          <li>Order Number: ${vars.order_number}</li>
          <li>Amount: ${vars.payment_amount}</li>
          <li>Customer: ${vars.user_name}</li>
          <li>Vendor: ${vars.vendor_name}</li>
          <li>Date: ${vars.order_date}</li>
        </ul>
      </div>
    `
  })
};

// Send email function
async function sendEmail(templateId, toEmail, toName, variables = {}) {
  try {
    const template = emailTemplates[templateId];
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const { subject, html } = template(variables);
    
    console.log(`📧 Sending ${templateId} to ${toEmail}...`);
    
    const { data, error } = await resend.emails.send({
      from: 'Urembo Hub <noreply@urembohub.com>',
      to: [toEmail],
      subject: subject,
      html: html,
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log(`✅ ${templateId} sent successfully:`, data?.id);
    return { success: true, emailId: data?.id };
  } catch (error) {
    console.error(`❌ ${templateId} failed:`, error.message);
    return { success: false, error: error.message };
  }
}

// Test functions
async function testAuthenticationEmails() {
  console.log('\n🔐 Testing Authentication Emails...');
  
  const tests = [
    ['auth-welcome', { user_name: TEST_USER_NAME, base_url: TEST_BASE_URL }],
    ['auth-verify-email', { user_name: TEST_USER_NAME, verification_url: `${TEST_BASE_URL}/verify?token=test123` }],
    ['auth-password-reset', { user_name: TEST_USER_NAME, reset_password_url: `${TEST_BASE_URL}/reset?token=test123` }],
    ['auth-password-changed', { user_name: TEST_USER_NAME }],
    ['auth-suspicious-login', { user_name: TEST_USER_NAME, login_ip: '192.168.1.100', login_location: 'New York, NY' }]
  ];

  for (const [templateId, variables] of tests) {
    await sendEmail(templateId, TEST_EMAIL, TEST_USER_NAME, variables);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }
}

async function testOnboardingEmails() {
  console.log('\n🚀 Testing Onboarding Emails...');
  
  const tests = [
    ['onboarding-account-created', { user_name: TEST_USER_NAME }],
    ['onboarding-profile-approved', { user_name: TEST_USER_NAME }],
    ['onboarding-profile-rejected', { user_name: TEST_USER_NAME, rejection_reason: 'Missing business license documentation' }],
    ['onboarding-payment-missing', { user_name: TEST_USER_NAME, payment_setup_url: `${TEST_BASE_URL}/setup-payment` }],
    ['onboarding-kyc-update', { user_name: TEST_USER_NAME, kyc_status: 'approved', rejection_reason: 'All documents verified successfully' }]
  ];

  for (const [templateId, variables] of tests) {
    await sendEmail(templateId, TEST_EMAIL, TEST_USER_NAME, variables);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }
}

async function testOrderEmails() {
  console.log('\n📦 Testing Order Emails...');
  
  const orderData = {
    order_id: 'ORD-2024-001',
    order_number: 'ORD-2024-001',
    order_total: '$150.00',
    order_currency: 'USD',
    order_date: new Date().toLocaleDateString(),
    user_name: TEST_USER_NAME
  };

  const tests = [
    ['order-new-placed', orderData],
    ['order-accepted', orderData],
    ['order-shipped', { ...orderData, tracking_number: 'TRK-123456789' }],
    ['order-delivered', orderData]
  ];

  for (const [templateId, variables] of tests) {
    await sendEmail(templateId, TEST_EMAIL, TEST_USER_NAME, variables);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }
}

async function testBookingEmails() {
  console.log('\n📅 Testing Booking Emails...');
  
  const bookingData = {
    client_name: TEST_USER_NAME,
    vendor_name: 'Glamour Studio',
    service_name: 'Hair Styling & Makeup',
    booking_id: 'BK-2024-001',
    appointment_date: '2024-01-15',
    appointment_time: '2:00 PM',
    booking_amount: '$200.00'
  };

  const tests = [
    ['booking-confirmed-client', bookingData],
    ['booking-confirmed-vendor', { ...bookingData, vendor_name: TEST_USER_NAME, client_name: 'Jane Smith' }],
    ['booking-reminder', bookingData]
  ];

  for (const [templateId, variables] of tests) {
    await sendEmail(templateId, TEST_EMAIL, TEST_USER_NAME, variables);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }
}

async function testPaymentEmails() {
  console.log('\n💳 Testing Payment Emails...');
  
  const paymentData = {
    user_name: TEST_USER_NAME,
    payment_amount: '$150.00',
    payment_currency: 'USD',
    payment_method: 'Credit Card',
    transaction_id: 'TXN-2024-001'
  };

  const tests = [
    ['payment-successful', paymentData],
    ['payment-failed', paymentData]
  ];

  for (const [templateId, variables] of tests) {
    await sendEmail(templateId, TEST_EMAIL, TEST_USER_NAME, variables);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }
}

async function testAdminEmails() {
  console.log('\n👨‍💼 Testing Admin Emails...');
  
  const tests = [
    ['admin-dispute-pending', {
      dispute_id: 'DISP-2024-001',
      alert_type: 'Service Quality',
      alert_description: 'Service did not meet expectations',
      order_id: 'ORD-2024-001',
      payment_amount: '$150.00'
    }],
    ['admin-high-value-order', {
      order_id: 'ORD-2024-001',
      order_number: 'ORD-2024-001',
      payment_amount: '$5000.00',
      user_name: 'John Doe',
      vendor_name: 'Premium Beauty Studio',
      order_date: new Date().toLocaleDateString()
    }]
  ];

  for (const [templateId, variables] of tests) {
    await sendEmail(templateId, TEST_EMAIL, TEST_USER_NAME, variables);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }
}

// Main test runner
async function runAllEmailTests() {
  console.log('🚀 Starting Node.js Email Testing Suite');
  console.log(`📧 Test emails will be sent to: ${TEST_EMAIL}`);
  console.log('=' .repeat(60));
  
  const startTime = Date.now();
  
  try {
    await testAuthenticationEmails();
    await testOnboardingEmails();
    await testOrderEmails();
    await testBookingEmails();
    await testPaymentEmails();
    await testAdminEmails();
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    console.log('\n' + '='.repeat(60));
    console.log('🎉 All email tests completed successfully!');
    console.log(`⏱️  Total time: ${duration.toFixed(2)} seconds`);
    console.log(`📧 Check your inbox at ${TEST_EMAIL} for all test emails`);
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ Email testing suite failed:', error);
    process.exit(1);
  }
}

// Individual test runners
async function runSingleCategoryTest(category) {
  console.log(`🚀 Running ${category} email tests`);
  console.log(`📧 Test emails will be sent to: ${TEST_EMAIL}`);
  console.log('=' .repeat(60));
  
  try {
    switch (category.toLowerCase()) {
      case 'auth':
      case 'authentication':
        await testAuthenticationEmails();
        break;
      case 'onboarding':
        await testOnboardingEmails();
        break;
      case 'orders':
        await testOrderEmails();
        break;
      case 'bookings':
        await testBookingEmails();
        break;
      case 'payments':
        await testPaymentEmails();
        break;
      case 'admin':
        await testAdminEmails();
        break;
      default:
        console.error(`❌ Unknown category: ${category}`);
        console.log('Available categories: auth, onboarding, orders, bookings, payments, admin');
        process.exit(1);
    }
    
    console.log('\n✅ Category test completed successfully!');
  } catch (error) {
    console.error(`❌ ${category} email test failed:`, error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  const category = process.argv[2];
  
  if (category) {
    runSingleCategoryTest(category);
  } else {
    runAllEmailTests();
  }
}

module.exports = {
  runAllEmailTests,
  runSingleCategoryTest,
  testAuthenticationEmails,
  testOnboardingEmails,
  testOrderEmails,
  testBookingEmails,
  testPaymentEmails,
  testAdminEmails,
  sendEmail
};
