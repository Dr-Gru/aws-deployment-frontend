import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// New Order Placed (to retailer/manufacturer)
export const generateNewOrderPlacedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'New Order Received',
    preheader: `Order #${variables.order_number || variables.order_id} needs your attention`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>You have received a new order that requires your attention:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Total:</strong> ${variables.order_currency || '$'}${variables.order_total}</p>
        <p style="margin: 0;"><strong>Order Date:</strong> ${variables.order_date || new Date().toLocaleDateString()}</p>
      </div>
      <p>Please review the order details and confirm or decline within 24 hours. Quick response times help maintain customer satisfaction and improve your seller rating.</p>
    `,
    cta_button: {
      text: 'Review Order',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}`
    },
    variables
  });
};

// Order Accepted
export const generateOrderAcceptedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Order Confirmed',
    preheader: `Your order #${variables.order_number || variables.order_id} has been accepted`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Great news! Your order has been accepted and is being prepared for shipment:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Total:</strong> ${variables.order_currency || '$'}${variables.order_total}</p>
        <p style="margin: 0;"><strong>Status:</strong> Confirmed & Processing</p>
      </div>
      <p>You'll receive another email with tracking information once your order ships. Expected processing time is 1-3 business days.</p>
    `,
    cta_button: {
      text: 'Track Order',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}`
    },
    variables
  });
};

// Order Shipped
export const generateOrderShippedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Order Shipped',
    preheader: `Your order #${variables.order_number || variables.order_id} is on its way`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your order has been shipped and is on its way to you!</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Tracking #:</strong> ${variables.tracking_number || 'Available soon'}</p>
        <p style="margin: 0;"><strong>Expected Delivery:</strong> ${variables.delivery_date || 'Within 3-5 business days'}</p>
      </div>
      <p>You can track your package using the tracking number above or click the button below to view real-time updates.</p>
    `,
    cta_button: {
      text: 'Track Package',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}/tracking`
    },
    variables
  });
};

// Order Delivered
export const generateOrderDeliveredTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Order Delivered',
    preheader: `Your order #${variables.order_number || variables.order_id} has been delivered`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your order has been successfully delivered!</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Delivered on:</strong> ${variables.delivery_date || new Date().toLocaleDateString()}</p>
        <p style="margin: 0;"><strong>Total:</strong> ${variables.order_currency || '$'}${variables.order_total}</p>
      </div>
      <p>We hope you're happy with your purchase! Please consider leaving a review to help other customers and support the seller.</p>
      <p>If you have any issues with your order, please contact us within 7 days for assistance.</p>
    `,
    cta_button: {
      text: 'Leave a Review',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}/review`
    },
    variables
  });
};

// Order Cancelled
export const generateOrderCancelledTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Order Cancelled',
    preheader: `Your order #${variables.order_number || variables.order_id} has been cancelled`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We're sorry to inform you that your order has been cancelled:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Total:</strong> ${variables.order_currency || '$'}${variables.order_total}</p>
        <p style="margin: 0;"><strong>Status:</strong> Cancelled</p>
      </div>
      <p>If you made a payment, a full refund will be processed automatically within 3-5 business days to your original payment method.</p>
      <p>We apologize for any inconvenience. Feel free to browse similar products or contact support if you need assistance.</p>
    `,
    cta_button: {
      text: 'Browse Similar Products',
      url: `${variables.base_url || 'https://urembohub.com'}/browse`
    },
    variables
  });
};

// Refund Initiated
export const generateRefundInitiatedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Refund Processing',
    preheader: `Refund of ${variables.order_currency || '$'}${variables.refund_amount} is being processed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your refund request has been approved and is now being processed:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Refund Amount:</strong> ${variables.order_currency || '$'}${variables.refund_amount}</p>
        <p style="margin: 0;"><strong>Processing Time:</strong> 3-5 business days</p>
      </div>
      <p>The refund will be credited to your original payment method. You'll receive a confirmation email once the refund is completed.</p>
    `,
    cta_button: {
      text: 'View Order Details',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}`
    },
    variables
  });
};

// Dispute Opened
export const generateDisputeOpenedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Dispute Opened',
    preheader: `A dispute has been opened for order #${variables.order_number || variables.order_id}`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>A dispute has been opened for your order. Our team will review the case and work to resolve it fairly:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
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

// Dispute Resolved
export const generateDisputeResolvedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Dispute Resolved',
    preheader: `The dispute for order #${variables.order_number || variables.order_id} has been resolved`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>The dispute for your order has been resolved by our team:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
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

// Template registry for order emails
export const orderTemplates = {
  'order-new-placed': generateNewOrderPlacedTemplate,
  'order-accepted': generateOrderAcceptedTemplate,
  'order-shipped': generateOrderShippedTemplate,
  'order-delivered': generateOrderDeliveredTemplate,
  'order-cancelled': generateOrderCancelledTemplate,
  'order-refund-initiated': generateRefundInitiatedTemplate,
  'order-dispute-opened': generateDisputeOpenedTemplate,
  'order-dispute-resolved': generateDisputeResolvedTemplate,
};