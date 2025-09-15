/**
 * Email Testing Script
 * 
 * This script tests all available email templates by sending test emails
 * to pablocasso20@gmail.com for verification.
 * 
 * Run with: npm run test:emails
 */

import { 
  sendAuthEmail, 
  sendOnboardingEmail, 
  sendOrderEmail, 
  sendBookingEmail, 
  sendPaymentEmail, 
  sendAdminEmail,
  emailService 
} from '@/lib/email/email-service';

// Test configuration
const TEST_EMAIL = 'pablocasso20@gmail.com';
const TEST_USER_NAME = 'Pablo Casso';
const TEST_BASE_URL = 'https://urembohub.com';

// Test data generators
const generateOrderData = () => ({
  order_number: 'ORD-2024-001',
  total_amount: '$150.00',
  currency: 'USD',
  created_at: new Date().toLocaleDateString(),
  customer_name: 'John Doe',
  vendor_name: 'Beauty Studio Pro'
});

const generateBookingData = () => ({
  id: 'BK-2024-001',
  service_name: 'Hair Styling & Makeup',
  vendor_name: 'Glamour Studio',
  client_name: 'Jane Smith',
  appointment_date: '2024-01-15',
  appointment_time: '2:00 PM',
  total_amount: '$200.00'
});

const generatePaymentData = () => ({
  amount: '$150.00',
  currency: 'USD',
  payment_method: 'Credit Card',
  transaction_id: 'TXN-2024-001',
  order_id: 'ORD-2024-001',
  booking_id: 'BK-2024-001'
});

const generateDisputeData = () => ({
  dispute_type: 'Service Quality',
  reason: 'Service did not meet expectations',
  order_id: 'ORD-2024-001',
  booking_id: 'BK-2024-001',
  amount: '$150.00'
});

// Test functions
async function testAuthenticationEmails() {
  console.log('\n🔐 Testing Authentication Emails...');
  
  try {
    // Welcome email
    console.log('  📧 Sending welcome email...');
    await sendAuthEmail.welcome(TEST_EMAIL, TEST_USER_NAME, TEST_BASE_URL);
    
    // Email verification
    console.log('  📧 Sending email verification...');
    await sendAuthEmail.verifyEmail(TEST_EMAIL, TEST_USER_NAME, `${TEST_BASE_URL}/verify?token=test123`);
    
    // Password reset
    console.log('  📧 Sending password reset...');
    await sendAuthEmail.passwordReset(TEST_EMAIL, TEST_USER_NAME, `${TEST_BASE_URL}/reset?token=test123`);
    
    // Password changed
    console.log('  📧 Sending password changed confirmation...');
    await sendAuthEmail.passwordChanged(TEST_EMAIL, TEST_USER_NAME);
    
    // Suspicious login
    console.log('  📧 Sending suspicious login alert...');
    await sendAuthEmail.suspiciousLogin(TEST_EMAIL, TEST_USER_NAME, '192.168.1.100', 'New York, NY');
    
    console.log('  ✅ Authentication emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Authentication email test failed:', error);
  }
}

async function testOnboardingEmails() {
  console.log('\n🚀 Testing Onboarding Emails...');
  
  try {
    // Account created
    console.log('  📧 Sending account created email...');
    await sendOnboardingEmail.accountCreated(TEST_EMAIL, TEST_USER_NAME);
    
    // Profile approved
    console.log('  📧 Sending profile approved email...');
    await sendOnboardingEmail.profileApproved(TEST_EMAIL, TEST_USER_NAME);
    
    // Profile rejected
    console.log('  📧 Sending profile rejected email...');
    await sendOnboardingEmail.profileRejected(TEST_EMAIL, TEST_USER_NAME, 'Missing business license documentation');
    
    // Payment missing
    console.log('  📧 Sending payment setup missing email...');
    await sendOnboardingEmail.paymentMissing(TEST_EMAIL, TEST_USER_NAME, `${TEST_BASE_URL}/setup-payment`);
    
    // KYC update
    console.log('  📧 Sending KYC update email...');
    await sendOnboardingEmail.kycUpdate(TEST_EMAIL, TEST_USER_NAME, 'approved', 'All documents verified successfully');
    
    console.log('  ✅ Onboarding emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Onboarding email test failed:', error);
  }
}

async function testOrderEmails() {
  console.log('\n📦 Testing Order Emails...');
  
  try {
    const orderData = generateOrderData();
    
    // New order placed
    console.log('  📧 Sending new order email...');
    await sendOrderEmail.newOrder(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001', orderData);
    
    // Order accepted
    console.log('  📧 Sending order accepted email...');
    await sendOrderEmail.orderAccepted(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001', orderData);
    
    // Order shipped
    console.log('  📧 Sending order shipped email...');
    await sendOrderEmail.orderShipped(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001', 'TRK-123456789');
    
    // Order delivered
    console.log('  📧 Sending order delivered email...');
    await sendOrderEmail.orderDelivered(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001');
    
    console.log('  ✅ Order emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Order email test failed:', error);
  }
}

async function testBookingEmails() {
  console.log('\n📅 Testing Booking Emails...');
  
  try {
    const bookingData = generateBookingData();
    
    // Booking confirmed (client)
    console.log('  📧 Sending booking confirmed (client) email...');
    await sendBookingEmail.confirmedClient(TEST_EMAIL, TEST_USER_NAME, bookingData);
    
    // Booking confirmed (vendor)
    console.log('  📧 Sending booking confirmed (vendor) email...');
    await sendBookingEmail.confirmedVendor(TEST_EMAIL, TEST_USER_NAME, bookingData);
    
    // Booking reminder
    console.log('  📧 Sending booking reminder email...');
    await sendBookingEmail.reminder(TEST_EMAIL, TEST_USER_NAME, bookingData);
    
    console.log('  ✅ Booking emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Booking email test failed:', error);
  }
}

async function testPaymentEmails() {
  console.log('\n💳 Testing Payment Emails...');
  
  try {
    const paymentData = generatePaymentData();
    
    // Payment successful
    console.log('  📧 Sending payment successful email...');
    await sendPaymentEmail.successful(TEST_EMAIL, TEST_USER_NAME, paymentData);
    
    // Payment failed
    console.log('  📧 Sending payment failed email...');
    await sendPaymentEmail.failed(TEST_EMAIL, TEST_USER_NAME, paymentData);
    
    console.log('  ✅ Payment emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Payment email test failed:', error);
  }
}

async function testAdminEmails() {
  console.log('\n👨‍💼 Testing Admin Emails...');
  
  try {
    const disputeData = generateDisputeData();
    const orderData = generateOrderData();
    
    // Dispute pending
    console.log('  📧 Sending dispute pending email...');
    await sendAdminEmail.disputePending(TEST_EMAIL, 'DISP-2024-001', disputeData);
    
    // High value order
    console.log('  📧 Sending high value order alert...');
    await sendAdminEmail.highValueOrder(TEST_EMAIL, 'ORD-2024-001', orderData);
    
    console.log('  ✅ Admin emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Admin email test failed:', error);
  }
}

async function testCustomTemplates() {
  console.log('\n🎨 Testing Custom Template Emails...');
  
  try {
    // Test additional order templates
    console.log('  📧 Sending order cancelled email...');
    await emailService.sendTemplateEmail({
      template_id: 'order-cancelled',
      to_email: TEST_EMAIL,
      to_name: TEST_USER_NAME,
      variables: {
        user_name: TEST_USER_NAME,
        order_id: 'ORD-2024-001',
        cancellation_reason: 'Customer requested cancellation'
      }
    });
    
    // Test refund initiated
    console.log('  📧 Sending refund initiated email...');
    await emailService.sendTemplateEmail({
      template_id: 'order-refund-initiated',
      to_email: TEST_EMAIL,
      to_name: TEST_USER_NAME,
      variables: {
        user_name: TEST_USER_NAME,
        order_id: 'ORD-2024-001',
        refund_amount: '$150.00',
        refund_reason: 'Service not as described'
      }
    });
    
    // Test booking rescheduled
    console.log('  📧 Sending booking rescheduled email...');
    await emailService.sendTemplateEmail({
      template_id: 'booking-rescheduled',
      to_email: TEST_EMAIL,
      to_name: TEST_USER_NAME,
      variables: {
        client_name: TEST_USER_NAME,
        service_name: 'Hair Styling & Makeup',
        appointment_date: '2024-01-20',
        appointment_time: '3:00 PM',
        reschedule_reason: 'Vendor requested time change'
      }
    });
    
    // Test payment escrow hold
    console.log('  📧 Sending payment escrow hold email...');
    await emailService.sendTemplateEmail({
      template_id: 'payment-escrow-hold',
      to_email: TEST_EMAIL,
      to_name: TEST_USER_NAME,
      variables: {
        user_name: TEST_USER_NAME,
        escrow_amount: '$150.00',
        release_conditions: 'Service completion confirmation required'
      }
    });
    
    console.log('  ✅ Custom template emails sent successfully!');
  } catch (error) {
    console.error('  ❌ Custom template email test failed:', error);
  }
}

// Main test runner
async function runAllEmailTests() {
  console.log('🚀 Starting Email Testing Suite');
  console.log(`📧 Test emails will be sent to: ${TEST_EMAIL}`);
  console.log('=' .repeat(50));
  
  const startTime = Date.now();
  
  try {
    await testAuthenticationEmails();
    await testOnboardingEmails();
    await testOrderEmails();
    await testBookingEmails();
    await testPaymentEmails();
    await testAdminEmails();
    await testCustomTemplates();
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    console.log('\n' + '='.repeat(50));
    console.log('🎉 All email tests completed successfully!');
    console.log(`⏱️  Total time: ${duration.toFixed(2)} seconds`);
    console.log(`📧 Check your inbox at ${TEST_EMAIL} for all test emails`);
    console.log('='.repeat(50));
    
  } catch (error) {
    console.error('\n❌ Email testing suite failed:', error);
    process.exit(1);
  }
}

// Individual test runners
async function runSingleCategoryTest(category: string) {
  console.log(`🚀 Running ${category} email tests`);
  console.log(`📧 Test emails will be sent to: ${TEST_EMAIL}`);
  console.log('=' .repeat(50));
  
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
      case 'custom':
        await testCustomTemplates();
        break;
      default:
        console.error(`❌ Unknown category: ${category}`);
        console.log('Available categories: auth, onboarding, orders, bookings, payments, admin, custom');
        process.exit(1);
    }
    
    console.log('\n✅ Category test completed successfully!');
  } catch (error) {
    console.error(`❌ ${category} email test failed:`, error);
    process.exit(1);
  }
}

// Export functions for use
export {
  runAllEmailTests,
  runSingleCategoryTest,
  testAuthenticationEmails,
  testOnboardingEmails,
  testOrderEmails,
  testBookingEmails,
  testPaymentEmails,
  testAdminEmails,
  testCustomTemplates
};

// Run if called directly
if (require.main === module) {
  const category = process.argv[2];
  
  if (category) {
    runSingleCategoryTest(category);
  } else {
    runAllEmailTests();
  }
}
