import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// Booking Confirmed (Client)
export const generateBookingConfirmedClientTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Booking Confirmed',
    preheader: `Your appointment with ${variables.vendor_name} is confirmed`,
    content: `
      <p>Hi ${variables.client_name || variables.user_name || 'there'},</p>
      <p>Your service booking has been confirmed! Here are the details:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Provider:</strong> ${variables.vendor_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Date & Time:</strong> ${variables.appointment_date} at ${variables.appointment_time}</p>
        <p style="margin: 0 0 10px 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
        <p style="margin: 0;"><strong>Total:</strong> ${variables.order_currency || '$'}${variables.booking_amount}</p>
      </div>
      <p>Please arrive 5-10 minutes early for your appointment. If you need to reschedule or cancel, please do so at least 24 hours in advance.</p>
      <p>We'll send you a reminder 24 hours before your appointment.</p>
    `,
    cta_button: {
      text: 'View Booking Details',
      url: `${variables.base_url || 'https://urembohub.com'}/bookings/${variables.booking_id}`
    },
    variables
  });
};

// Booking Confirmed (Vendor)
export const generateBookingConfirmedVendorTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'New Booking Received',
    preheader: `${variables.client_name} has booked ${variables.service_name}`,
    content: `
      <p>Hi ${variables.vendor_name || variables.user_name || 'there'},</p>
      <p>You have received a new booking for your services:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Client:</strong> ${variables.client_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Date & Time:</strong> ${variables.appointment_date} at ${variables.appointment_time}</p>
        <p style="margin: 0 0 10px 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
        <p style="margin: 0;"><strong>Amount:</strong> ${variables.order_currency || '$'}${variables.booking_amount}</p>
      </div>
      <p>Please prepare for this appointment and ensure all necessary materials and equipment are ready. The booking has been automatically added to your schedule.</p>
    `,
    cta_button: {
      text: 'View Schedule',
      url: `${variables.base_url || 'https://urembohub.com'}/vendor/schedule`
    },
    variables
  });
};

// Booking Reminder
export const generateBookingReminderTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Appointment Reminder',
    preheader: `Your appointment with ${variables.vendor_name} is tomorrow`,
    content: `
      <p>Hi ${variables.client_name || variables.user_name || 'there'},</p>
      <p>This is a friendly reminder about your upcoming appointment:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Provider:</strong> ${variables.vendor_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Date & Time:</strong> ${variables.appointment_date} at ${variables.appointment_time}</p>
        <p style="margin: 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
      </div>
      <p><strong>Important reminders:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Please arrive 5-10 minutes early</li>
        <li>Bring any required items or preparations discussed</li>
        <li>Contact the provider if you're running late</li>
      </ul>
      <p>Need to reschedule? Please do so as soon as possible to avoid cancellation fees.</p>
    `,
    cta_button: {
      text: 'View Booking',
      url: `${variables.base_url || 'https://urembohub.com'}/bookings/${variables.booking_id}`
    },
    variables
  });
};

// Booking Rescheduled
export const generateBookingRescheduledTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Booking Rescheduled',
    preheader: `Your appointment has been moved to ${variables.appointment_date}`,
    content: `
      <p>Hi ${variables.client_name || variables.user_name || 'there'},</p>
      <p>Your booking has been successfully rescheduled. Here are your new appointment details:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Provider:</strong> ${variables.vendor_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>New Date & Time:</strong> ${variables.appointment_date} at ${variables.appointment_time}</p>
        <p style="margin: 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
      </div>
      <p>Please make note of your new appointment time. All other details remain the same.</p>
      <p>We'll send you a reminder 24 hours before your new appointment date.</p>
    `,
    cta_button: {
      text: 'Add to Calendar',
      url: variables.reschedule_url || `${variables.base_url || 'https://urembohub.com'}/bookings/${variables.booking_id}/calendar`
    },
    variables
  });
};

// Booking Cancelled
export const generateBookingCancelledTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Booking Cancelled',
    preheader: `Your appointment for ${variables.service_name} has been cancelled`,
    content: `
      <p>Hi ${variables.client_name || variables.user_name || 'there'},</p>
      <p>Your booking has been cancelled as requested:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Provider:</strong> ${variables.vendor_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Original Date:</strong> ${variables.appointment_date} at ${variables.appointment_time}</p>
        <p style="margin: 0;"><strong>Status:</strong> Cancelled</p>
      </div>
      <p>If you made a payment, a refund will be processed according to the cancellation policy. Please allow 3-5 business days for the refund to appear in your account.</p>
      <p>We'd love to serve you again! Feel free to book another appointment anytime.</p>
    `,
    cta_button: {
      text: 'Book Again',
      url: `${variables.base_url || 'https://urembohub.com'}/services`
    },
    variables
  });
};

// Service Completed (by vendor)
export const generateServiceCompletedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Service Completed',
    preheader: `Please confirm your service with ${variables.vendor_name} is complete`,
    content: `
      <p>Hi ${variables.client_name || variables.user_name || 'there'},</p>
      <p>${variables.vendor_name} has marked your service as completed. Please confirm that you received the service satisfactorily:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Provider:</strong> ${variables.vendor_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Date:</strong> ${variables.appointment_date}</p>
        <p style="margin: 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
      </div>
      <p>By confirming completion, the payment will be released to the service provider. If there are any issues, please contact us before confirming.</p>
      <p><strong>Please confirm within 48 hours to avoid automatic confirmation.</strong></p>
    `,
    cta_button: {
      text: 'Confirm Service Completion',
      url: variables.confirm_completion_url || `${variables.base_url || 'https://urembohub.com'}/bookings/${variables.booking_id}/confirm`
    },
    variables
  });
};

// Service Delivery Confirmed
export const generateServiceDeliveryConfirmedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Service Confirmed & Payment Released',
    preheader: 'Thank you for confirming your service completion',
    content: `
      <p>Hi ${variables.client_name || variables.user_name || 'there'},</p>
      <p>Thank you for confirming that your service was completed satisfactorily. The payment has been released to ${variables.vendor_name}.</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Provider:</strong> ${variables.vendor_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Amount:</strong> ${variables.order_currency || '$'}${variables.booking_amount}</p>
        <p style="margin: 0;"><strong>Status:</strong> Completed & Paid</p>
      </div>
      <p>We hope you had a great experience! Please consider leaving a review to help other customers and support the service provider.</p>
    `,
    cta_button: {
      text: 'Leave a Review',
      url: `${variables.base_url || 'https://urembohub.com'}/bookings/${variables.booking_id}/review`
    },
    variables
  });
};

// Booking Dispute Templates (similar to order disputes)
export const generateBookingDisputeOpenedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Booking Dispute Opened',
    preheader: `A dispute has been opened for booking #${variables.booking_id}`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>A dispute has been opened for your service booking. Our team will review the case and work to resolve it fairly:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Dispute #:</strong> ${variables.dispute_id}</p>
        <p style="margin: 0;"><strong>Status:</strong> Under Review</p>
      </div>
      <p>Please provide any additional information or evidence that might help resolve this dispute. Our team typically resolves disputes within 5-7 business days.</p>
    `,
    cta_button: {
      text: 'View Dispute Details',
      url: `${variables.base_url || 'https://urembohub.com'}/disputes/${variables.dispute_id}`
    },
    variables
  });
};

export const generateBookingDisputeResolvedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Booking Dispute Resolved',
    preheader: `The dispute for booking #${variables.booking_id} has been resolved`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>The dispute for your service booking has been resolved by our team:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${variables.service_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Booking ID:</strong> ${variables.booking_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Dispute #:</strong> ${variables.dispute_id}</p>
        <p style="margin: 0;"><strong>Status:</strong> Resolved</p>
      </div>
      <p>Any applicable refunds or compensation will be processed within 3-5 business days. You can view the full resolution details by clicking the button below.</p>
      <p>Thank you for your patience while we worked to resolve this matter.</p>
    `,
    cta_button: {
      text: 'View Resolution Details',
      url: `${variables.base_url || 'https://urembohub.com'}/disputes/${variables.dispute_id}`
    },
    variables
  });
};

// Template registry for booking emails
export const bookingTemplates = {
  'booking-confirmed-client': generateBookingConfirmedClientTemplate,
  'booking-confirmed-vendor': generateBookingConfirmedVendorTemplate,
  'booking-reminder': generateBookingReminderTemplate,
  'booking-rescheduled': generateBookingRescheduledTemplate,
  'booking-cancelled': generateBookingCancelledTemplate,
  'booking-service-completed': generateServiceCompletedTemplate,
  'booking-delivery-confirmed': generateServiceDeliveryConfirmedTemplate,
  'booking-dispute-opened': generateBookingDisputeOpenedTemplate,
  'booking-dispute-resolved': generateBookingDisputeResolvedTemplate,
};