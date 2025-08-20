// Email template types and interfaces
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  category: EmailCategory;
  variables: Record<string, string>;
  version: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type EmailCategory = 
  | 'authentication'
  | 'onboarding'
  | 'orders'
  | 'bookings'
  | 'payments'
  | 'admin';

export interface EmailVariables {
  // Common variables
  user_name?: string;
  user_email?: string;
  company_name?: string;
  support_email?: string;
  logo_url?: string;
  base_url?: string;
  
  // Authentication
  verification_url?: string;
  reset_password_url?: string;
  login_ip?: string;
  login_location?: string;
  
  // Onboarding
  profile_status?: string;
  rejection_reason?: string;
  kyc_status?: string;
  payment_setup_url?: string;
  
  // Orders
  order_id?: string;
  order_number?: string;
  order_total?: string;
  order_currency?: string;
  order_date?: string;
  tracking_number?: string;
  delivery_date?: string;
  refund_amount?: string;
  dispute_id?: string;
  
  // Bookings
  booking_id?: string;
  service_name?: string;
  appointment_date?: string;
  appointment_time?: string;
  vendor_name?: string;
  client_name?: string;
  booking_amount?: string;
  reschedule_url?: string;
  confirm_completion_url?: string;
  
  // Payments
  payment_amount?: string;
  payment_currency?: string;
  payment_method?: string;
  transaction_id?: string;
  escrow_amount?: string;
  commission_amount?: string;
  payout_amount?: string;
  payout_date?: string;
  
  // Admin
  alert_type?: string;
  alert_description?: string;
  action_required?: boolean;
  batch_summary?: string;
}

export interface EmailConfig {
  from_name: string;
  from_email: string;
  reply_to?: string;
  track_opens?: boolean;
  track_clicks?: boolean;
}

export interface SendEmailRequest {
  template_id: string;
  to_email: string;
  to_name?: string;
  variables: EmailVariables;
  config?: Partial<EmailConfig>;
}