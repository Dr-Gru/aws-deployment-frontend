import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// New Dispute Pending Review
export const generateDisputePendingReviewTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'New Dispute Requires Review',
    preheader: `Dispute #${variables.dispute_id} needs admin attention`,
    content: `
      <p>Hi Admin,</p>
      <p>A new dispute has been submitted and requires your review:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Dispute ID:</strong> ${variables.dispute_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Type:</strong> ${variables.alert_type || 'General Dispute'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Order/Booking:</strong> ${variables.order_id || variables.booking_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Amount:</strong> ${variables.payment_currency || '$'}${variables.payment_amount}</p>
        <p style="margin: 0;"><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
      </div>
      <p><strong>Description:</strong></p>
      <p style="background-color: hsl(210, 40%, 96.1%); padding: 15px; border-radius: 6px; margin: 15px 0; font-style: italic;">
        ${variables.alert_description || 'No description provided'}
      </p>
      <p><strong>Action Required:</strong> ${variables.action_required ? 'Yes - Immediate attention needed' : 'Review when convenient'}</p>
    `,
    cta_button: {
      text: 'Review Dispute',
      url: `${variables.base_url || 'https://urembohub.com'}/admin/disputes/${variables.dispute_id}`
    },
    variables
  });
};

// High-Value Order Alert
export const generateHighValueOrderAlertTemplate = (variables: EmailVariables): string => {
  const threshold = parseFloat(variables.payment_amount || '0');
  
  return generateBaseEmailHTML({
    title: 'High-Value Order Alert',
    preheader: `Order #${variables.order_number || variables.order_id} exceeds ${variables.payment_currency || '$'}${threshold} threshold`,
    content: `
      <p>Hi Admin,</p>
      <p>A high-value order has been placed that exceeds the monitoring threshold:</p>
      <div style="background-color: hsl(222.2, 47.4%, 11.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(222.2, 47.4%, 11.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Order #:</strong> ${variables.order_number || variables.order_id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Amount:</strong> ${variables.payment_currency || '$'}${variables.payment_amount}</p>
        <p style="margin: 0 0 10px 0;"><strong>Customer:</strong> ${variables.user_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Vendor:</strong> ${variables.vendor_name || 'N/A'}</p>
        <p style="margin: 0;"><strong>Date:</strong> ${variables.order_date || new Date().toLocaleString()}</p>
      </div>
      <p>This order may require additional verification or monitoring due to its high value.</p>
      <p><strong>Recommended Actions:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Verify customer payment method</li>
        <li>Review vendor's fulfillment capability</li>
        <li>Monitor transaction for any suspicious activity</li>
        <li>Consider expedited customer service</li>
      </ul>
    `,
    cta_button: {
      text: 'Review Order',
      url: `${variables.base_url || 'https://urembohub.com'}/admin/orders/${variables.order_id}`
    },
    variables
  });
};

// Payout Batch Summary
export const generatePayoutBatchSummaryTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Daily Payout Batch Summary',
    preheader: 'Summary of today\'s payout processing',
    content: `
      <p>Hi Admin,</p>
      <p>Here's the summary of today's payout batch processing:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <div style="margin-bottom: 15px;">
          <strong>Batch Statistics:</strong>
        </div>
        ${variables.batch_summary || `
        <p style="margin: 5px 0;"><strong>Total Payouts:</strong> 45</p>
        <p style="margin: 5px 0;"><strong>Successful:</strong> 42</p>
        <p style="margin: 5px 0;"><strong>Failed:</strong> 3</p>
        <p style="margin: 5px 0;"><strong>Total Amount:</strong> $12,450.75</p>
        <p style="margin: 5px 0;"><strong>Processing Time:</strong> 14 minutes</p>
        `}
      </div>
      <p><strong>Status Breakdown:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li><span style="color: hsl(142, 76%, 36%);">✓</span> 42 payouts completed successfully</li>
        <li><span style="color: hsl(0, 84.2%, 60.2%);">✗</span> 3 payouts failed (require attention)</li>
        <li><span style="color: hsl(222.2, 47.4%, 11.2%);">⏳</span> 0 payouts pending retry</li>
      </ul>
      <p>Failed payouts have been flagged for manual review. Affected vendors have been notified automatically.</p>
    `,
    cta_button: {
      text: 'View Full Report',
      url: `${variables.base_url || 'https://urembohub.com'}/admin/payouts/batch-report`
    },
    variables
  });
};

// System Performance Alert
export const generateSystemPerformanceAlertTemplate = (variables: EmailVariables): string => {
  const isUrgent = variables.action_required;
  
  return generateBaseEmailHTML({
    title: `${isUrgent ? 'URGENT: ' : ''}System Performance Alert`,
    preheader: `${variables.alert_type || 'Performance'} alert detected`,
    content: `
      <p>Hi Admin,</p>
      <p>A system performance alert has been detected:</p>
      <div style="background-color: ${isUrgent ? 'hsl(0, 84.2%, 60.2%, 0.1)' : 'hsl(222.2, 47.4%, 11.2%, 0.1)'}; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid ${isUrgent ? 'hsl(0, 84.2%, 60.2%)' : 'hsl(222.2, 47.4%, 11.2%)'};">
        <p style="margin: 0 0 10px 0;"><strong>Alert Type:</strong> ${variables.alert_type || 'Performance Issue'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Severity:</strong> ${isUrgent ? 'URGENT' : 'Medium'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
        <p style="margin: 0;"><strong>Action Required:</strong> ${isUrgent ? 'Immediate' : 'Monitor'}</p>
      </div>
      <p><strong>Details:</strong></p>
      <p style="background-color: hsl(210, 40%, 96.1%); padding: 15px; border-radius: 6px; margin: 15px 0;">
        ${variables.alert_description || 'System performance metrics have exceeded normal thresholds'}
      </p>
      ${isUrgent ? 
        '<p><strong>⚠️ This alert requires immediate attention to prevent service disruption.</strong></p>' :
        '<p>Please review system metrics and consider scaling resources if needed.</p>'
      }
    `,
    cta_button: {
      text: isUrgent ? 'View System Status' : 'Check Metrics',
      url: `${variables.base_url || 'https://urembohub.com'}/admin/system/monitoring`
    },
    variables
  });
};

// Security Incident Alert
export const generateSecurityIncidentAlertTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'SECURITY ALERT: Incident Detected',
    preheader: 'Immediate attention required for security incident',
    content: `
      <p>Hi Admin,</p>
      <p><strong>⚠️ A security incident has been detected and requires immediate attention.</strong></p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 20px; border-radius: 6px; margin: 20px 0; border: 2px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0 0 10px 0;"><strong>Incident Type:</strong> ${variables.alert_type || 'Security Breach'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Severity:</strong> HIGH</p>
        <p style="margin: 0 0 10px 0;"><strong>Detected At:</strong> ${new Date().toLocaleString()}</p>
        <p style="margin: 0;"><strong>Affected User:</strong> ${variables.user_email || 'Multiple users'}</p>
      </div>
      <p><strong>Incident Details:</strong></p>
      <p style="background-color: hsl(210, 40%, 96.1%); padding: 15px; border-radius: 6px; margin: 15px 0;">
        ${variables.alert_description || 'Suspicious activity detected that may indicate a security breach'}
      </p>
      <p><strong>Immediate Actions Required:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Review security logs immediately</li>
        <li>Assess the scope of the incident</li>
        <li>Consider temporary account restrictions if needed</li>
        <li>Document all findings for compliance</li>
      </ul>
    `,
    cta_button: {
      text: 'Access Security Dashboard',
      url: `${variables.base_url || 'https://urembohub.com'}/admin/security/incidents`
    },
    variables
  });
};

// New Business Registration
export const generateNewBusinessRegistrationTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'New Business Registration',
    preheader: `${variables.user_name} has registered as a ${variables.alert_type || 'business'} user`,
    content: `
      <p>Hi Admin,</p>
      <p>A new business has registered on the platform and is pending verification:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Business Name:</strong> ${variables.user_name}</p>
        <p style="margin: 0 0 10px 0;"><strong>Email:</strong> ${variables.user_email}</p>
        <p style="margin: 0 0 10px 0;"><strong>Business Type:</strong> ${variables.alert_type || 'Not specified'}</p>
        <p style="margin: 0 0 10px 0;"><strong>Registration Date:</strong> ${new Date().toLocaleString()}</p>
        <p style="margin: 0;"><strong>Status:</strong> Pending Verification</p>
      </div>
      <p>Please review the business registration details and complete the verification process within 48 hours to maintain good customer experience.</p>
      <p><strong>Verification Checklist:</strong></p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Verify business documents</li>
        <li>Check business license validity</li>
        <li>Review submitted information for accuracy</li>
        <li>Approve or request additional information</li>
      </ul>
    `,
    cta_button: {
      text: 'Review Application',
      url: `${variables.base_url || 'https://urembohub.com'}/admin/businesses/pending`
    },
    variables
  });
};

// Template registry for admin emails
export const adminTemplates = {
  'admin-dispute-pending': generateDisputePendingReviewTemplate,
  'admin-high-value-order': generateHighValueOrderAlertTemplate,
  'admin-payout-batch': generatePayoutBatchSummaryTemplate,
  'admin-performance-alert': generateSystemPerformanceAlertTemplate,
  'admin-security-incident': generateSecurityIncidentAlertTemplate,
  'admin-new-business': generateNewBusinessRegistrationTemplate,
};