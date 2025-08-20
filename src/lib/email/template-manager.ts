import { EmailVariables } from './types';
import { authenticationTemplates } from './templates/authentication';
import { onboardingTemplates } from './templates/onboarding';
import { orderTemplates } from './templates/orders';
import { bookingTemplates } from './templates/bookings';
import { paymentTemplates } from './templates/payments';
import { adminTemplates } from './templates/admin';

// All available templates
export const ALL_TEMPLATES = {
  ...authenticationTemplates,
  ...onboardingTemplates,
  ...orderTemplates,
  ...bookingTemplates,
  ...paymentTemplates,
  ...adminTemplates,
};

export type TemplateId = keyof typeof ALL_TEMPLATES;

// Template metadata for organization and management
export const TEMPLATE_METADATA: Record<TemplateId, {
  name: string;
  category: string;
  description: string;
  version: string;
  requiredVariables: (keyof EmailVariables)[];
  defaultSubject: string;
}> = {
  // Authentication
  'auth-welcome': {
    name: 'Welcome Email',
    category: 'authentication',
    description: 'Welcome new users to the platform',
    version: '1.0.0',
    requiredVariables: ['user_name'],
    defaultSubject: 'Welcome to Urembo Hub!'
  },
  'auth-verify-email': {
    name: 'Email Verification',
    category: 'authentication',
    description: 'Email verification for new accounts',
    version: '1.0.0',
    requiredVariables: ['user_name', 'verification_url'],
    defaultSubject: 'Verify Your Email Address'
  },
  'auth-password-reset': {
    name: 'Password Reset',
    category: 'authentication',
    description: 'Password reset instructions',
    version: '1.0.0',
    requiredVariables: ['user_name', 'reset_password_url'],
    defaultSubject: 'Reset Your Password'
  },
  'auth-password-changed': {
    name: 'Password Changed',
    category: 'authentication',  
    description: 'Password change confirmation',
    version: '1.0.0',
    requiredVariables: ['user_name'],
    defaultSubject: 'Password Changed Successfully'
  },
  'auth-suspicious-login': {
    name: 'Suspicious Login',
    category: 'authentication',
    description: 'Alert for unusual login activity',
    version: '1.0.0',
    requiredVariables: ['user_name', 'login_ip'],
    defaultSubject: 'Security Alert: Unusual Login Activity'
  },

  // Onboarding
  'onboarding-account-created': {
    name: 'Account Created',
    category: 'onboarding',
    description: 'Account creation confirmation for business users',
    version: '1.0.0',
    requiredVariables: ['user_name'],
    defaultSubject: 'Account Created Successfully'
  },
  'onboarding-profile-approved': {
    name: 'Profile Approved',
    category: 'onboarding',
    description: 'Business profile approval notification',
    version: '1.0.0',
    requiredVariables: ['user_name'],
    defaultSubject: 'Congratulations! Your Profile is Approved'
  },
  'onboarding-profile-rejected': {
    name: 'Profile Rejected',
    category: 'onboarding',
    description: 'Business profile rejection notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'rejection_reason'],
    defaultSubject: 'Profile Review Update Required'
  },
  'onboarding-payment-missing': {
    name: 'Payment Setup Missing',
    category: 'onboarding',
    description: 'Reminder to setup payment details',
    version: '1.0.0',
    requiredVariables: ['user_name'],
    defaultSubject: 'Payment Setup Required'
  },
  'onboarding-kyc-update': {
    name: 'KYC Status Update',
    category: 'onboarding',
    description: 'KYC document verification status',
    version: '1.0.0',
    requiredVariables: ['user_name', 'kyc_status'],
    defaultSubject: 'KYC Documents Status Update'
  },

  // Orders
  'order-new-placed': {
    name: 'New Order Placed',
    category: 'orders',
    description: 'New order notification for vendors',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id', 'order_total'],
    defaultSubject: 'New Order Received'
  },
  'order-accepted': {
    name: 'Order Accepted',
    category: 'orders',
    description: 'Order acceptance notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id'],
    defaultSubject: 'Order Confirmed'
  },
  'order-shipped': {
    name: 'Order Shipped',
    category: 'orders',
    description: 'Order shipment notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id'],
    defaultSubject: 'Order Shipped'
  },
  'order-delivered': {
    name: 'Order Delivered',
    category: 'orders',
    description: 'Order delivery confirmation',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id'],
    defaultSubject: 'Order Delivered'
  },
  'order-cancelled': {
    name: 'Order Cancelled',
    category: 'orders',
    description: 'Order cancellation notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id'],
    defaultSubject: 'Order Cancelled'
  },
  'order-refund-initiated': {
    name: 'Refund Initiated',
    category: 'orders',
    description: 'Refund processing notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id', 'refund_amount'],
    defaultSubject: 'Refund Processing'
  },
  'order-dispute-opened': {
    name: 'Order Dispute Opened',
    category: 'orders',
    description: 'Order dispute notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id', 'dispute_id'],
    defaultSubject: 'Dispute Opened'
  },
  'order-dispute-resolved': {
    name: 'Order Dispute Resolved',
    category: 'orders',
    description: 'Order dispute resolution notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'order_id', 'dispute_id'],
    defaultSubject: 'Dispute Resolved'
  },

  // Bookings
  'booking-confirmed-client': {
    name: 'Booking Confirmed (Client)',
    category: 'bookings',
    description: 'Booking confirmation for clients',
    version: '1.0.0',
    requiredVariables: ['client_name', 'service_name', 'vendor_name', 'booking_id'],
    defaultSubject: 'Booking Confirmed'
  },
  'booking-confirmed-vendor': {
    name: 'Booking Confirmed (Vendor)',
    category: 'bookings',
    description: 'New booking notification for vendors',
    version: '1.0.0',
    requiredVariables: ['vendor_name', 'service_name', 'client_name', 'booking_id'],
    defaultSubject: 'New Booking Received'
  },
  'booking-reminder': {
    name: 'Booking Reminder',
    category: 'bookings',
    description: 'Appointment reminder notification',
    version: '1.0.0',
    requiredVariables: ['client_name', 'service_name', 'appointment_date'],
    defaultSubject: 'Appointment Reminder'
  },
  'booking-rescheduled': {
    name: 'Booking Rescheduled',
    category: 'bookings',
    description: 'Appointment reschedule notification',
    version: '1.0.0',
    requiredVariables: ['client_name', 'service_name', 'appointment_date'],
    defaultSubject: 'Booking Rescheduled'
  },
  'booking-cancelled': {
    name: 'Booking Cancelled',
    category: 'bookings',
    description: 'Appointment cancellation notification',
    version: '1.0.0',
    requiredVariables: ['client_name', 'service_name'],
    defaultSubject: 'Booking Cancelled'
  },
  'booking-service-completed': {
    name: 'Service Completed',
    category: 'bookings',
    description: 'Service completion confirmation request',
    version: '1.0.0',
    requiredVariables: ['client_name', 'service_name', 'vendor_name', 'booking_id'],
    defaultSubject: 'Service Completed'
  },
  'booking-delivery-confirmed': {
    name: 'Service Delivery Confirmed',
    category: 'bookings',
    description: 'Service delivery confirmation and payment release',
    version: '1.0.0',
    requiredVariables: ['client_name', 'service_name', 'vendor_name'],
    defaultSubject: 'Service Confirmed & Payment Released'
  },
  'booking-dispute-opened': {
    name: 'Booking Dispute Opened',
    category: 'bookings',
    description: 'Booking dispute notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'booking_id', 'dispute_id'],
    defaultSubject: 'Booking Dispute Opened'
  },
  'booking-dispute-resolved': {
    name: 'Booking Dispute Resolved',
    category: 'bookings',
    description: 'Booking dispute resolution notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'booking_id', 'dispute_id'],
    defaultSubject: 'Booking Dispute Resolved'
  },

  // Payments
  'payment-successful': {
    name: 'Payment Successful',
    category: 'payments',
    description: 'Payment success confirmation',
    version: '1.0.0',
    requiredVariables: ['user_name', 'payment_amount'],
    defaultSubject: 'Payment Successful'
  },
  'payment-failed': {
    name: 'Payment Failed',
    category: 'payments',
    description: 'Payment failure notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'payment_amount'],
    defaultSubject: 'Payment Failed'
  },
  'payment-escrow-hold': {
    name: 'Escrow Hold Notice',
    category: 'payments',
    description: 'Payment escrow hold notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'escrow_amount'],
    defaultSubject: 'Payment Held in Escrow'
  },
  'payment-commission-deducted': {
    name: 'Commission Deducted',
    category: 'payments',
    description: 'Commission deduction notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'commission_amount'],
    defaultSubject: 'Commission Deducted'
  },
  'payment-payout-initiated': {
    name: 'Payout Initiated',
    category: 'payments',
    description: 'Payout processing notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'payout_amount'],
    defaultSubject: 'Payout Initiated'
  },
  'payment-payout-successful': {
    name: 'Payout Successful',
    category: 'payments',
    description: 'Payout completion notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'payout_amount'],
    defaultSubject: 'Payout Completed'
  },
  'payment-payout-failed': {
    name: 'Payout Failed',
    category: 'payments',
    description: 'Payout failure notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'payout_amount'],
    defaultSubject: 'Payout Failed - Action Required'
  },
  'payment-refund-processed': {
    name: 'Refund Processed',
    category: 'payments',
    description: 'Refund completion notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'refund_amount'],
    defaultSubject: 'Refund Processed'
  },

  // Admin
  'admin-dispute-pending': {
    name: 'Dispute Pending Review',
    category: 'admin',
    description: 'New dispute requiring admin review',
    version: '1.0.0',
    requiredVariables: ['dispute_id'],
    defaultSubject: 'New Dispute Requires Review'
  },
  'admin-high-value-order': {
    name: 'High-Value Order Alert',
    category: 'admin',
    description: 'High-value order monitoring alert',
    version: '1.0.0',
    requiredVariables: ['order_id', 'payment_amount'],
    defaultSubject: 'High-Value Order Alert'
  },
  'admin-payout-batch': {
    name: 'Payout Batch Summary',
    category: 'admin',
    description: 'Daily payout batch processing summary',
    version: '1.0.0',
    requiredVariables: [],
    defaultSubject: 'Daily Payout Batch Summary'
  },
  'admin-performance-alert': {
    name: 'Performance Alert',
    category: 'admin',
    description: 'System performance monitoring alert',
    version: '1.0.0',
    requiredVariables: ['alert_type'],
    defaultSubject: 'System Performance Alert'
  },
  'admin-security-incident': {
    name: 'Security Incident',
    category: 'admin',
    description: 'Security incident notification',
    version: '1.0.0',
    requiredVariables: ['alert_type'],
    defaultSubject: 'SECURITY ALERT: Incident Detected'
  },
  'admin-new-business': {
    name: 'New Business Registration',
    category: 'admin',
    description: 'New business registration notification',
    version: '1.0.0',
    requiredVariables: ['user_name', 'user_email'],
    defaultSubject: 'New Business Registration'
  },
};

// Generate email content using template
export const generateEmailContent = (
  templateId: TemplateId,
  variables: EmailVariables
): { html: string; subject: string } => {
  const template = ALL_TEMPLATES[templateId];
  const metadata = TEMPLATE_METADATA[templateId];
  
  if (!template) {
    throw new Error(`Template not found: ${templateId}`);
  }

  // Set default variables if not provided
  const processedVariables: EmailVariables = {
    company_name: 'Urembo Hub',
    support_email: 'support@urembohub.com',
    base_url: 'https://urembohub.com',
    logo_url: 'https://via.placeholder.com/150x50/222222/ffffff?text=Urembo+Hub',
    ...variables,
  };

  // Check required variables
  const missingVariables = metadata.requiredVariables.filter(
    varName => !processedVariables[varName]
  );
  
  if (missingVariables.length > 0) {
    console.warn(`Missing required variables for ${templateId}:`, missingVariables);
  }

  const html = template(processedVariables);
  const subject = variables.user_name ? 
    metadata.defaultSubject.replace('{{user_name}}', variables.user_name) : 
    metadata.defaultSubject;

  return { html, subject };
};

// Get templates by category
export const getTemplatesByCategory = (category: string) => {
  return Object.entries(TEMPLATE_METADATA)
    .filter(([_, metadata]) => metadata.category === category)
    .map(([id, metadata]) => ({ id: id as TemplateId, ...metadata }));
};

// Get all template categories
export const getTemplateCategories = () => {
  const categories = new Set(
    Object.values(TEMPLATE_METADATA).map(metadata => metadata.category)
  );
  return Array.from(categories);
};

// Validate template variables
export const validateTemplateVariables = (
  templateId: TemplateId, 
  variables: EmailVariables
): { isValid: boolean; missingVariables: string[] } => {
  const metadata = TEMPLATE_METADATA[templateId];
  if (!metadata) {
    return { isValid: false, missingVariables: ['Template not found'] };
  }

  const missingVariables = metadata.requiredVariables.filter(
    varName => !variables[varName]
  );

  return {
    isValid: missingVariables.length === 0,
    missingVariables: missingVariables as string[]
  };
};