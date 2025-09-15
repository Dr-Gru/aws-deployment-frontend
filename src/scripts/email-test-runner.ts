/**
 * Simple Email Test Runner
 * 
 * This is a simplified version that can be run directly in the browser
 * or as a standalone script to test specific email types.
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

// Quick test functions for specific email types
export const emailTests = {
  // Test disputePending email specifically
  async testDisputePending() {
    console.log('📧 Testing disputePending email...');
    try {
      const result = await sendAdminEmail.disputePending(
        TEST_EMAIL,
        'DISP-2024-001',
        {
          dispute_type: 'Service Quality',
          reason: 'Service did not meet expectations',
          order_id: 'ORD-2024-001',
          booking_id: 'BK-2024-001',
          amount: '$150.00'
        }
      );
      console.log('✅ Dispute pending email sent:', result);
      return result;
    } catch (error) {
      console.error('❌ Dispute pending email failed:', error);
      throw error;
    }
  },

  // Test kycUpdate email specifically
  async testKycUpdate() {
    console.log('📧 Testing kycUpdate email...');
    try {
      const result = await sendOnboardingEmail.kycUpdate(
        TEST_EMAIL,
        TEST_USER_NAME,
        'approved',
        'All documents verified successfully'
      );
      console.log('✅ KYC update email sent:', result);
      return result;
    } catch (error) {
      console.error('❌ KYC update email failed:', error);
      throw error;
    }
  },

  // Test all admin emails
  async testAllAdminEmails() {
    console.log('📧 Testing all admin emails...');
    const results = [];
    
    try {
      // Dispute pending
      results.push(await this.testDisputePending());
      
      // High value order
      console.log('📧 Testing high value order email...');
      const highValueResult = await sendAdminEmail.highValueOrder(
        TEST_EMAIL,
        'ORD-2024-001',
        {
          order_number: 'ORD-2024-001',
          total_amount: '$5000.00',
          currency: 'USD',
          customer_name: 'John Doe',
          vendor_name: 'Premium Beauty Studio',
          created_at: new Date().toLocaleDateString()
        }
      );
      results.push(highValueResult);
      console.log('✅ High value order email sent:', highValueResult);
      
      return results;
    } catch (error) {
      console.error('❌ Admin emails test failed:', error);
      throw error;
    }
  },

  // Test all onboarding emails
  async testAllOnboardingEmails() {
    console.log('📧 Testing all onboarding emails...');
    const results = [];
    
    try {
      // Account created
      console.log('📧 Testing account created email...');
      const accountCreated = await sendOnboardingEmail.accountCreated(TEST_EMAIL, TEST_USER_NAME);
      results.push(accountCreated);
      console.log('✅ Account created email sent:', accountCreated);
      
      // Profile approved
      console.log('📧 Testing profile approved email...');
      const profileApproved = await sendOnboardingEmail.profileApproved(TEST_EMAIL, TEST_USER_NAME);
      results.push(profileApproved);
      console.log('✅ Profile approved email sent:', profileApproved);
      
      // Profile rejected
      console.log('📧 Testing profile rejected email...');
      const profileRejected = await sendOnboardingEmail.profileRejected(
        TEST_EMAIL, 
        TEST_USER_NAME, 
        'Missing business license documentation'
      );
      results.push(profileRejected);
      console.log('✅ Profile rejected email sent:', profileRejected);
      
      // Payment missing
      console.log('📧 Testing payment missing email...');
      const paymentMissing = await sendOnboardingEmail.paymentMissing(
        TEST_EMAIL, 
        TEST_USER_NAME, 
        'https://urembohub.com/setup-payment'
      );
      results.push(paymentMissing);
      console.log('✅ Payment missing email sent:', paymentMissing);
      
      // KYC update
      results.push(await this.testKycUpdate());
      
      return results;
    } catch (error) {
      console.error('❌ Onboarding emails test failed:', error);
      throw error;
    }
  },

  // Test all authentication emails
  async testAllAuthEmails() {
    console.log('📧 Testing all authentication emails...');
    const results = [];
    
    try {
      // Welcome
      console.log('📧 Testing welcome email...');
      const welcome = await sendAuthEmail.welcome(TEST_EMAIL, TEST_USER_NAME, 'https://urembohub.com');
      results.push(welcome);
      console.log('✅ Welcome email sent:', welcome);
      
      // Email verification
      console.log('📧 Testing email verification...');
      const verifyEmail = await sendAuthEmail.verifyEmail(
        TEST_EMAIL, 
        TEST_USER_NAME, 
        'https://urembohub.com/verify?token=test123'
      );
      results.push(verifyEmail);
      console.log('✅ Email verification sent:', verifyEmail);
      
      // Password reset
      console.log('📧 Testing password reset...');
      const passwordReset = await sendAuthEmail.passwordReset(
        TEST_EMAIL, 
        TEST_USER_NAME, 
        'https://urembohub.com/reset?token=test123'
      );
      results.push(passwordReset);
      console.log('✅ Password reset sent:', passwordReset);
      
      // Password changed
      console.log('📧 Testing password changed...');
      const passwordChanged = await sendAuthEmail.passwordChanged(TEST_EMAIL, TEST_USER_NAME);
      results.push(passwordChanged);
      console.log('✅ Password changed sent:', passwordChanged);
      
      // Suspicious login
      console.log('📧 Testing suspicious login...');
      const suspiciousLogin = await sendAuthEmail.suspiciousLogin(
        TEST_EMAIL, 
        TEST_USER_NAME, 
        '192.168.1.100', 
        'New York, NY'
      );
      results.push(suspiciousLogin);
      console.log('✅ Suspicious login sent:', suspiciousLogin);
      
      return results;
    } catch (error) {
      console.error('❌ Authentication emails test failed:', error);
      throw error;
    }
  },

  // Test all order emails
  async testAllOrderEmails() {
    console.log('📧 Testing all order emails...');
    const results = [];
    
    try {
      const orderData = {
        order_number: 'ORD-2024-001',
        total_amount: '$150.00',
        currency: 'USD',
        created_at: new Date().toLocaleDateString(),
        customer_name: 'John Doe',
        vendor_name: 'Beauty Studio Pro'
      };
      
      // New order
      console.log('📧 Testing new order email...');
      const newOrder = await sendOrderEmail.newOrder(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001', orderData);
      results.push(newOrder);
      console.log('✅ New order email sent:', newOrder);
      
      // Order accepted
      console.log('📧 Testing order accepted email...');
      const orderAccepted = await sendOrderEmail.orderAccepted(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001', orderData);
      results.push(orderAccepted);
      console.log('✅ Order accepted email sent:', orderAccepted);
      
      // Order shipped
      console.log('📧 Testing order shipped email...');
      const orderShipped = await sendOrderEmail.orderShipped(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001', 'TRK-123456789');
      results.push(orderShipped);
      console.log('✅ Order shipped email sent:', orderShipped);
      
      // Order delivered
      console.log('📧 Testing order delivered email...');
      const orderDelivered = await sendOrderEmail.orderDelivered(TEST_EMAIL, TEST_USER_NAME, 'ORD-2024-001');
      results.push(orderDelivered);
      console.log('✅ Order delivered email sent:', orderDelivered);
      
      return results;
    } catch (error) {
      console.error('❌ Order emails test failed:', error);
      throw error;
    }
  },

  // Test all booking emails
  async testAllBookingEmails() {
    console.log('📧 Testing all booking emails...');
    const results = [];
    
    try {
      const bookingData = {
        id: 'BK-2024-001',
        service_name: 'Hair Styling & Makeup',
        vendor_name: 'Glamour Studio',
        client_name: 'Jane Smith',
        appointment_date: '2024-01-15',
        appointment_time: '2:00 PM',
        total_amount: '$200.00'
      };
      
      // Booking confirmed (client)
      console.log('📧 Testing booking confirmed (client) email...');
      const confirmedClient = await sendBookingEmail.confirmedClient(TEST_EMAIL, TEST_USER_NAME, bookingData);
      results.push(confirmedClient);
      console.log('✅ Booking confirmed (client) email sent:', confirmedClient);
      
      // Booking confirmed (vendor)
      console.log('📧 Testing booking confirmed (vendor) email...');
      const confirmedVendor = await sendBookingEmail.confirmedVendor(TEST_EMAIL, TEST_USER_NAME, bookingData);
      results.push(confirmedVendor);
      console.log('✅ Booking confirmed (vendor) email sent:', confirmedVendor);
      
      // Booking reminder
      console.log('📧 Testing booking reminder email...');
      const reminder = await sendBookingEmail.reminder(TEST_EMAIL, TEST_USER_NAME, bookingData);
      results.push(reminder);
      console.log('✅ Booking reminder email sent:', reminder);
      
      return results;
    } catch (error) {
      console.error('❌ Booking emails test failed:', error);
      throw error;
    }
  },

  // Test all payment emails
  async testAllPaymentEmails() {
    console.log('📧 Testing all payment emails...');
    const results = [];
    
    try {
      const paymentData = {
        amount: '$150.00',
        currency: 'USD',
        payment_method: 'Credit Card',
        transaction_id: 'TXN-2024-001',
        order_id: 'ORD-2024-001',
        booking_id: 'BK-2024-001'
      };
      
      // Payment successful
      console.log('📧 Testing payment successful email...');
      const successful = await sendPaymentEmail.successful(TEST_EMAIL, TEST_USER_NAME, paymentData);
      results.push(successful);
      console.log('✅ Payment successful email sent:', successful);
      
      // Payment failed
      console.log('📧 Testing payment failed email...');
      const failed = await sendPaymentEmail.failed(TEST_EMAIL, TEST_USER_NAME, paymentData);
      results.push(failed);
      console.log('✅ Payment failed email sent:', failed);
      
      return results;
    } catch (error) {
      console.error('❌ Payment emails test failed:', error);
      throw error;
    }
  },

  // Run all tests
  async runAllTests() {
    console.log('🚀 Starting Complete Email Test Suite');
    console.log(`📧 All emails will be sent to: ${TEST_EMAIL}`);
    console.log('=' .repeat(60));
    
    const startTime = Date.now();
    const allResults = [];
    
    try {
      allResults.push(await this.testAllAuthEmails());
      allResults.push(await this.testAllOnboardingEmails());
      allResults.push(await this.testAllOrderEmails());
      allResults.push(await this.testAllBookingEmails());
      allResults.push(await this.testAllPaymentEmails());
      allResults.push(await this.testAllAdminEmails());
      
      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      
      console.log('\n' + '='.repeat(60));
      console.log('🎉 All email tests completed successfully!');
      console.log(`⏱️  Total time: ${duration.toFixed(2)} seconds`);
      console.log(`📧 Check your inbox at ${TEST_EMAIL} for all test emails`);
      console.log(`📊 Total email categories tested: ${allResults.length}`);
      console.log('='.repeat(60));
      
      return allResults;
    } catch (error) {
      console.error('\n❌ Email test suite failed:', error);
      throw error;
    }
  }
};

// Make functions available globally for browser console testing
if (typeof window !== 'undefined') {
  (window as any).emailTests = emailTests;
}

export default emailTests;
