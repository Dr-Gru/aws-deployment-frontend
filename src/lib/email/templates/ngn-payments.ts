import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// Payment Successful in NGN
export const generateNGNPaymentSuccessfulTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payment Successful - NGN',
    preheader: `Your payment of ₦${variables.payment_amount} has been processed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your payment has been successfully processed in Nigerian Naira! Here are the details:</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #28a745; margin: 0 0 15px 0;">Payment Confirmed</h3>
        <p style="margin: 5px 0;"><strong>Amount:</strong> ₦${variables.payment_amount}</p>
        <p style="margin: 5px 0;"><strong>Currency:</strong> Nigerian Naira (NGN)</p>
        <p style="margin: 5px 0;"><strong>Order ID:</strong> ${variables.order_id || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Payment Reference:</strong> ${variables.order_id || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Transaction Date:</strong> ${new Date().toLocaleDateString()}</p>
      </div>
      
      <p>Your order is now being processed. You'll receive another email when your order ships.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="#"
           style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Order Details
        </a>
      </div>
      
      <p>If you have any questions about your order, please don't hesitate to contact our support team.</p>
      
      <p>Thank you for choosing Urembo Hub!</p>
    `,
    variables
  });
};

// Payout Initiated in NGN
export const generateNGNPayoutInitiatedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payout Initiated - NGN',
    preheader: `Your payout of ₦${variables.payout_amount} is being processed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We've initiated a payout to your account. Here are the details:</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #17a2b8; margin: 0 0 15px 0;">Payout Details</h3>
        <p style="margin: 5px 0;"><strong>Gross Amount:</strong> ₦${variables.payment_amount || '0'}</p>
        <p style="margin: 5px 0;"><strong>Commission:</strong> -₦${variables.commission_amount || '0'}</p>
        <p style="margin: 5px 0;"><strong>Net Payout:</strong> ₦${variables.payout_amount}</p>
        <p style="margin: 5px 0;"><strong>Currency:</strong> Nigerian Naira (NGN)</p>
        <p style="margin: 5px 0;"><strong>Payout Reference:</strong> ${variables.order_id || 'N/A'}</p>
      </div>
      
      <p>The payout will be processed within 1-3 business days and will appear in your registered bank account.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="#"
           style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Payout History
        </a>
      </div>
      
      <p>If you don't receive your payout within the expected timeframe, please contact our support team.</p>
      
      <p>Thank you for being a valued partner!</p>
    `,
    variables
  });
};

// Order Created - NGN
export const generateNGNOrderCreatedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Order Created - NGN',
    preheader: `New order for ₦${variables.order_total}`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>A new order has been created and is ready for payment:</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #007bff; margin: 0 0 15px 0;">Order Summary</h3>
        <p style="margin: 5px 0;"><strong>Order ID:</strong> ${variables.order_id || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Total Amount:</strong> ₦${variables.order_total}</p>
        <p style="margin: 5px 0;"><strong>Currency:</strong> Nigerian Naira (NGN)</p>
        <p style="margin: 5px 0;"><strong>Items:</strong> 1 item(s)</p>
        <p style="margin: 5px 0;"><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
      </div>
      
      <p>Please complete your payment to confirm this order. All payments are processed securely in Nigerian Naira.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="#" 
           style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Complete Payment (₦${variables.order_total})
        </a>
      </div>
      
      <p>This order will expire in 24 hours if payment is not completed.</p>
      
      <p>Thank you for shopping with Urembo Hub!</p>
    `,
    variables
  });
};

// Commission Deducted - NGN
export const generateNGNCommissionDeductedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Commission Processing - NGN',
    preheader: `Commission of ₦${variables.commission_amount} processed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>A commission has been processed for a recent transaction:</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #6c757d; margin: 0 0 15px 0;">Commission Details</h3>
        <p style="margin: 5px 0;"><strong>Transaction Amount:</strong> ₦${variables.payment_amount || '0'}</p>
        <p style="margin: 5px 0;"><strong>Commission:</strong> ₦${variables.commission_amount}</p>
        <p style="margin: 5px 0;"><strong>Your Net Earnings:</strong> ₦${variables.payment_amount || '0'}</p>
        <p style="margin: 5px 0;"><strong>Currency:</strong> Nigerian Naira (NGN)</p>
        <p style="margin: 5px 0;"><strong>Order ID:</strong> ${variables.order_id || 'N/A'}</p>
      </div>
      
      <p>Your net earnings will be available for payout once any escrow conditions are met.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="#" 
           style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Financial Dashboard
        </a>
      </div>
      
      <p>All commission calculations are transparent and can be viewed in your dashboard.</p>
      
      <p>Thank you for being part of the Urembo Hub ecosystem!</p>
    `,
    variables
  });
};

// NGN Payment Templates Registry
export const ngnPaymentTemplates = {
  'ngn-payment-successful': generateNGNPaymentSuccessfulTemplate,
  'ngn-payout-initiated': generateNGNPayoutInitiatedTemplate,
  'ngn-order-created': generateNGNOrderCreatedTemplate,
  'ngn-commission-deducted': generateNGNCommissionDeductedTemplate,
};