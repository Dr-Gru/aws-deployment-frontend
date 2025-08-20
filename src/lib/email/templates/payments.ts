import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// Payment Successful (Client)
export const generatePaymentSuccessfulTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payment Successful',
    preheader: `Your payment of ${variables.payment_currency || '$'}${variables.payment_amount} has been processed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your payment has been successfully processed! Here are the details:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Amount:</strong> ${variables.payment_currency || '$'}${variables.payment_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Payment Method:</strong> ${variables.payment_method || 'Card ending in ****'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Transaction ID:</strong> ${variables.transaction_id}</p>
        <p style="margin: 0;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      </div>
      ${variables.order_id ? 
        '<p>Your order is now being processed and you\'ll receive updates on its status via email.</p>' :
        variables.booking_id ?
        '<p>Your service booking is confirmed and the provider has been notified.</p>' :
        '<p>Thank you for your payment. You should receive your purchase confirmation shortly.</p>'
      }
    `,
    cta_button: variables.order_id ? {
      text: 'Track Order',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}`
    } : variables.booking_id ? {
      text: 'View Booking',
      url: `${variables.base_url || 'https://urembohub.com'}/bookings/${variables.booking_id}`
    } : {
      text: 'View Account',
      url: `${variables.base_url || 'https://urembohub.com'}/dashboard`
    },
    variables
  });
};

// Payment Failed
export const generatePaymentFailedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payment Failed',
    preheader: `We couldn't process your payment of ${variables.payment_currency || '$'}${variables.payment_amount}`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We encountered an issue processing your payment:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Amount:</strong> ${variables.payment_currency || '$'}${variables.payment_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Payment Method:</strong> ${variables.payment_method || 'Card'}</p>
        <p style="margin: 0;"><strong>Status:</strong> Failed</p>
      </div>
      <p><strong>Common reasons for payment failure:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Insufficient funds</li>
        <li>Expired card</li>
        <li>Incorrect billing information</li>
        <li>Bank security restrictions</li>
      </ul>
      <p>Please check your payment details and try again. If the problem persists, contact your bank or try a different payment method.</p>
    `,
    cta_button: {
      text: 'Retry Payment',
      url: `${variables.base_url || 'https://urembohub.com'}/payment/retry?transaction=${variables.transaction_id}`
    },
    variables
  });
};

// Escrow Hold Notice
export const generateEscrowHoldNoticeTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payment Held in Escrow',
    preheader: `Your payment of ${variables.payment_currency || '$'}${variables.escrow_amount} is securely held`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your payment has been received and is being held securely in escrow until your order/service is completed:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Amount Held:</strong> ${variables.payment_currency || '$'}${variables.escrow_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Transaction ID:</strong> ${variables.transaction_id}</p>
        <p style="margin: 0;"><strong>Status:</strong> Held in Escrow</p>
      </div>
      <p><strong>What is escrow?</strong><br>
      Escrow protects both buyers and sellers. Your payment is held securely until you confirm that you've received your order or service as expected.</p>
      <p>The payment will be automatically released to the seller once you confirm completion, or after a specified time period if no issues are reported.</p>
    `,
    cta_button: variables.order_id ? {
      text: 'Track Order',
      url: `${variables.base_url || 'https://urembohub.com'}/orders/${variables.order_id}`
    } : {
      text: 'View Transaction',
      url: `${variables.base_url || 'https://urembohub.com'}/transactions/${variables.transaction_id}`
    },
    variables
  });
};

// Commission Deducted
export const generateCommissionDeductedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Commission Deducted',
    preheader: `Platform commission of ${variables.payment_currency || '$'}${variables.commission_amount} has been deducted`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>A platform commission has been deducted from your recent transaction:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Transaction Amount:</strong> ${variables.payment_currency || '$'}${variables.payment_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Commission:</strong> ${variables.payment_currency || '$'}${variables.commission_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Net Amount:</strong> ${variables.payment_currency || '$'}${(parseFloat(variables.payment_amount || '0') - parseFloat(variables.commission_amount || '0')).toFixed(2)}</p>
        <p style="margin: 0;"><strong>Transaction ID:</strong> ${variables.transaction_id}</p>
      </div>
      <p>This commission helps us maintain the platform, provide customer support, and ensure secure transactions.</p>
      <p>You can view detailed commission breakdowns and your earnings history in your dashboard.</p>
    `,
    cta_button: {
      text: 'View Earnings',
      url: `${variables.base_url || 'https://urembohub.com'}/earnings`
    },
    variables
  });
};

// Payout Initiated
export const generatePayoutInitiatedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payout Initiated',
    preheader: `Your payout of ${variables.payment_currency || '$'}${variables.payout_amount} is being processed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your payout request has been initiated and is being processed:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Payout Amount:</strong> ${variables.payment_currency || '$'}${variables.payout_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Payment Method:</strong> ${variables.payment_method || 'Bank Transfer'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Expected Date:</strong> ${variables.payout_date || 'Within 3-5 business days'}</p>
        <p style="margin: 0;"><strong>Status:</strong> Processing</p>
      </div>
      <p>Your payout will be transferred to your registered payment method. You'll receive a confirmation email once the transfer is completed.</p>
    `,
    cta_button: {
      text: 'View Payout History',
      url: `${variables.base_url || 'https://urembohub.com'}/payouts`
    },
    variables
  });
};

// Payout Successful
export const generatePayoutSuccessfulTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payout Completed',
    preheader: `Your payout of ${variables.payment_currency || '$'}${variables.payout_amount} has been sent`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Great news! Your payout has been successfully completed:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Payout Amount:</strong> ${variables.payment_currency || '$'}${variables.payout_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Payment Method:</strong> ${variables.payment_method || 'Bank Transfer'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Completion Date:</strong> ${variables.payout_date || new Date().toLocaleDateString()}</p>
        <p style="margin: 0;"><strong>Status:</strong> Completed</p>
      </div>
      <p>The funds should appear in your account within 1-2 business days, depending on your bank's processing time.</p>
      <p>Thank you for being a valued partner on our platform!</p>
    `,
    cta_button: {
      text: 'View Payout Details',
      url: `${variables.base_url || 'https://urembohub.com'}/payouts`
    },
    variables
  });
};

// Payout Failed
export const generatePayoutFailedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payout Failed - Action Required',
    preheader: `We couldn't process your payout of ${variables.payment_currency || '$'}${variables.payout_amount}`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We encountered an issue processing your payout:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Payout Amount:</strong> ${variables.payment_currency || '$'}${variables.payout_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Payment Method:</strong> ${variables.payment_method || 'Bank Transfer'}</p>
        <p style="margin: 0;"><strong>Status:</strong> Failed</p>
      </div>
      <p><strong>Common reasons for payout failure:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Incorrect bank account details</li>
        <li>Account closure or restrictions</li>
        <li>Bank processing issues</li>
        <li>Insufficient account verification</li>
      </ul>
      <p>Please check and update your payment information, then try again. If you need assistance, our support team is here to help.</p>
    `,
    cta_button: {
      text: 'Update Payment Info',
      url: `${variables.base_url || 'https://urembohub.com'}/payment-settings`
    },
    variables
  });
};

// Refund Processed
export const generateRefundProcessedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Refund Processed',
    preheader: `Your refund of ${variables.payment_currency || '$'}${variables.refund_amount} has been completed`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your refund has been successfully processed:</p>
      <div style="background-color: hsl(142, 76%, 36%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(142, 76%, 36%);">
        <p style="margin: 0 0 10px 0;"><strong>Refund Amount:</strong> ${variables.payment_currency || '$'}${variables.refund_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Original Transaction:</strong> ${variables.transaction_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Refund Date:</strong> ${new Date().toLocaleDateString()}</p>
        <p style="margin: 0;"><strong>Status:</strong> Completed</p>
      </div>
      <p>The refund has been credited to your original payment method. Depending on your bank or card issuer, it may take 3-10 business days to appear in your account.</p>
      <p>If you don't see the refund in your account after this time, please contact your bank or reach out to our support team.</p>
    `,
    cta_button: {
      text: 'View Transaction History',
      url: `${variables.base_url || 'https://urembohub.com'}/transactions`
    },
    variables
  });
};

// Template registry for payment emails
export const paymentTemplates = {
  'payment-successful': generatePaymentSuccessfulTemplate,
  'payment-failed': generatePaymentFailedTemplate,
  'payment-escrow-hold': generateEscrowHoldNoticeTemplate,
  'payment-commission-deducted': generateCommissionDeductedTemplate,
  'payment-payout-initiated': generatePayoutInitiatedTemplate,
  'payment-payout-successful': generatePayoutSuccessfulTemplate,
  'payment-payout-failed': generatePayoutFailedTemplate,
  'payment-refund-processed': generateRefundProcessedTemplate,
};