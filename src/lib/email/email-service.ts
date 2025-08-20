import { supabase } from '@/integrations/supabase/client';
import { SendEmailRequest, EmailConfig } from './types';
import { generateEmailContent, TemplateId } from './template-manager';

// Default email configuration
const DEFAULT_CONFIG: EmailConfig = {
  from_name: 'Urembo Hub',
  from_email: 'noreply@urembohub.com',
  reply_to: 'support@urembohub.com',
  track_opens: true,
  track_clicks: true,
};

// Email service class
export class EmailService {
  private config: EmailConfig;

  constructor(config?: Partial<EmailConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Send email using template
   */
  async sendTemplateEmail(request: SendEmailRequest): Promise<{ success: boolean; error?: string }> {
    try {
      // Generate email content from template
      const { html, subject } = generateEmailContent(
        request.template_id as TemplateId,
        request.variables
      );

      // Merge config
      const emailConfig = { ...this.config, ...request.config };

      // Call Supabase Edge Function to send email
      const { data, error } = await supabase.functions.invoke('send-email', {
        body: {
          to_email: request.to_email,
          to_name: request.to_name,
          from_email: emailConfig.from_email,
          from_name: emailConfig.from_name,
          reply_to: emailConfig.reply_to,
          subject,
          html_body: html,
          track_opens: emailConfig.track_opens,
          track_clicks: emailConfig.track_clicks,
          template_id: request.template_id,
          variables: request.variables,
        },
      });

      if (error) {
        console.error('Email sending error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Email service error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Send bulk emails using template
   */
  async sendBulkTemplateEmails(
    templateId: TemplateId,
    recipients: Array<{
      email: string;
      name?: string;
      variables: Record<string, string>;
    }>
  ): Promise<{ success: boolean; results: Array<{ email: string; success: boolean; error?: string }> }> {
    const results: Array<{ email: string; success: boolean; error?: string }> = [];
    let overallSuccess = true;

    for (const recipient of recipients) {
      const result = await this.sendTemplateEmail({
        template_id: templateId,
        to_email: recipient.email,
        to_name: recipient.name,
        variables: recipient.variables,
      });

      results.push({
        email: recipient.email,
        success: result.success,
        error: result.error,
      });

      if (!result.success) {
        overallSuccess = false;
      }

      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return { success: overallSuccess, results };
  }

  /**
   * Generate secure tokenized links for guest actions
   */
  generateSecureToken(data: Record<string, any>, expirationHours: number = 24): string {
    const payload = {
      ...data,
      exp: Date.now() + (expirationHours * 60 * 60 * 1000),
      iat: Date.now(),
    };
    
    // In production, use proper JWT signing with a secret
    return btoa(JSON.stringify(payload));
  }

  /**
   * Create secure links for guest users
   */
  createSecureLinks(baseUrl: string, data: Record<string, any>) {
    const token = this.generateSecureToken(data);
    
    return {
      confirm_booking: `${baseUrl}/guest/confirm-booking?token=${token}`,
      confirm_service_delivered: `${baseUrl}/guest/confirm-service?token=${token}`,
      reset_password: `${baseUrl}/auth/reset-password?token=${token}`,
      verify_email: `${baseUrl}/auth/verify-email?token=${token}`,
      order_tracking: `${baseUrl}/guest/track-order?token=${token}`,
      cancel_booking: `${baseUrl}/guest/cancel-booking?token=${token}`,
    };
  }
}

// Singleton instance
export const emailService = new EmailService();

// Convenience functions for common email scenarios

/**
 * Send authentication emails
 */
export const sendAuthEmail = {
  welcome: (userEmail: string, userName: string, baseUrl?: string) =>
    emailService.sendTemplateEmail({
      template_id: 'auth-welcome',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName, base_url: baseUrl },
    }),

  verifyEmail: (userEmail: string, userName: string, verificationUrl: string) =>
    emailService.sendTemplateEmail({
      template_id: 'auth-verify-email',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName, verification_url: verificationUrl },
    }),

  passwordReset: (userEmail: string, userName: string, resetUrl: string) =>
    emailService.sendTemplateEmail({
      template_id: 'auth-password-reset',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName, reset_password_url: resetUrl },
    }),

  passwordChanged: (userEmail: string, userName: string) =>
    emailService.sendTemplateEmail({
      template_id: 'auth-password-changed',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName },
    }),

  suspiciousLogin: (userEmail: string, userName: string, loginIp: string, location?: string) =>
    emailService.sendTemplateEmail({
      template_id: 'auth-suspicious-login',
      to_email: userEmail,
      to_name: userName,
      variables: { 
        user_name: userName, 
        login_ip: loginIp, 
        login_location: location 
      },
    }),
};

/**
 * Send onboarding emails
 */
export const sendOnboardingEmail = {
  accountCreated: (userEmail: string, userName: string) =>
    emailService.sendTemplateEmail({
      template_id: 'onboarding-account-created',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName },
    }),

  profileApproved: (userEmail: string, userName: string) =>
    emailService.sendTemplateEmail({
      template_id: 'onboarding-profile-approved',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName },
    }),

  profileRejected: (userEmail: string, userName: string, reason: string) =>
    emailService.sendTemplateEmail({
      template_id: 'onboarding-profile-rejected',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName, rejection_reason: reason },
    }),

  paymentMissing: (userEmail: string, userName: string, setupUrl?: string) =>
    emailService.sendTemplateEmail({
      template_id: 'onboarding-payment-missing',
      to_email: userEmail,
      to_name: userName,
      variables: { user_name: userName, payment_setup_url: setupUrl },
    }),

  kycUpdate: (userEmail: string, userName: string, status: string, reason?: string) =>
    emailService.sendTemplateEmail({
      template_id: 'onboarding-kyc-update',
      to_email: userEmail,
      to_name: userName,
      variables: { 
        user_name: userName, 
        kyc_status: status, 
        rejection_reason: reason 
      },
    }),
};

/**
 * Send order emails
 */
export const sendOrderEmail = {
  newOrder: (vendorEmail: string, vendorName: string, orderId: string, orderData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'order-new-placed',
      to_email: vendorEmail,
      to_name: vendorName,
      variables: {
        user_name: vendorName,
        order_id: orderId,
        order_number: orderData.order_number,
        order_total: orderData.total_amount,
        order_currency: orderData.currency,
        order_date: orderData.created_at,
      },
    }),

  orderAccepted: (customerEmail: string, customerName: string, orderId: string, orderData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'order-accepted',
      to_email: customerEmail,
      to_name: customerName,
      variables: {
        user_name: customerName,
        order_id: orderId,
        order_number: orderData.order_number,
        order_total: orderData.total_amount,
        order_currency: orderData.currency,
      },
    }),

  orderShipped: (customerEmail: string, customerName: string, orderId: string, trackingNumber?: string) =>
    emailService.sendTemplateEmail({
      template_id: 'order-shipped',
      to_email: customerEmail,
      to_name: customerName,
      variables: {
        user_name: customerName,
        order_id: orderId,
        tracking_number: trackingNumber,
      },
    }),

  orderDelivered: (customerEmail: string, customerName: string, orderId: string) =>
    emailService.sendTemplateEmail({
      template_id: 'order-delivered',
      to_email: customerEmail,
      to_name: customerName,
      variables: {
        user_name: customerName,
        order_id: orderId,
      },
    }),
};

/**
 * Send booking emails
 */
export const sendBookingEmail = {
  confirmedClient: (clientEmail: string, clientName: string, bookingData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'booking-confirmed-client',
      to_email: clientEmail,
      to_name: clientName,
      variables: {
        client_name: clientName,
        service_name: bookingData.service_name,
        vendor_name: bookingData.vendor_name,
        booking_id: bookingData.id,
        appointment_date: bookingData.appointment_date,
        appointment_time: bookingData.appointment_time,
        booking_amount: bookingData.total_amount,
      },
    }),

  confirmedVendor: (vendorEmail: string, vendorName: string, bookingData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'booking-confirmed-vendor',
      to_email: vendorEmail,
      to_name: vendorName,
      variables: {
        vendor_name: vendorName,
        service_name: bookingData.service_name,
        client_name: bookingData.client_name,
        booking_id: bookingData.id,
        appointment_date: bookingData.appointment_date,
        appointment_time: bookingData.appointment_time,
        booking_amount: bookingData.total_amount,
      },
    }),

  reminder: (clientEmail: string, clientName: string, bookingData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'booking-reminder',
      to_email: clientEmail,
      to_name: clientName,
      variables: {
        client_name: clientName,
        service_name: bookingData.service_name,
        vendor_name: bookingData.vendor_name,
        booking_id: bookingData.id,
        appointment_date: bookingData.appointment_date,
        appointment_time: bookingData.appointment_time,
      },
    }),
};

/**
 * Send payment emails
 */
export const sendPaymentEmail = {
  successful: (userEmail: string, userName: string, paymentData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'payment-successful',
      to_email: userEmail,
      to_name: userName,
      variables: {
        user_name: userName,
        payment_amount: paymentData.amount,
        payment_currency: paymentData.currency,
        payment_method: paymentData.payment_method,
        transaction_id: paymentData.transaction_id,
        order_id: paymentData.order_id,
        booking_id: paymentData.booking_id,
      },
    }),

  failed: (userEmail: string, userName: string, paymentData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'payment-failed',
      to_email: userEmail,
      to_name: userName,
      variables: {
        user_name: userName,
        payment_amount: paymentData.amount,
        payment_currency: paymentData.currency,
        payment_method: paymentData.payment_method,
        transaction_id: paymentData.transaction_id,
      },
    }),
};

/**
 * Send admin emails
 */
export const sendAdminEmail = {
  disputePending: (adminEmail: string, disputeId: string, disputeData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'admin-dispute-pending',
      to_email: adminEmail,
      variables: {
        dispute_id: disputeId,
        alert_type: disputeData.dispute_type,
        alert_description: disputeData.reason,
        order_id: disputeData.order_id,
        booking_id: disputeData.booking_id,
        payment_amount: disputeData.amount,
        action_required: true,
      },
    }),

  highValueOrder: (adminEmail: string, orderId: string, orderData: any) =>
    emailService.sendTemplateEmail({
      template_id: 'admin-high-value-order',
      to_email: adminEmail,
      variables: {
        order_id: orderId,
        order_number: orderData.order_number,
        payment_amount: orderData.total_amount,
        payment_currency: orderData.currency,
        user_name: orderData.customer_name,
        vendor_name: orderData.vendor_name,
        order_date: orderData.created_at,
      },
    }),
};