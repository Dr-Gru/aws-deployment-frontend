import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// Account Created
export const generateAccountCreatedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Account Created Successfully',
    preheader: 'Your business account is now under review',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Thank you for creating your business account with ${variables.company_name || 'Urembo Hub'}!</p>
      <p>Your account has been created and is currently under review by our team. We'll verify your business information and approve your account within 24-48 hours.</p>
      <p>You'll receive another email once your account has been approved and you can start using all our business features.</p>
      <p>In the meantime, feel free to browse our platform and familiarize yourself with our services.</p>
    `,
    cta_button: {
      text: 'Browse Platform',
      url: `${variables.base_url || 'https://urembohub.com'}/browse`
    },
    variables
  });
};

// Profile Approved
export const generateProfileApprovedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Congratulations! Your Profile is Approved',
    preheader: 'Welcome to the Urembo Hub community',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Great news! Your business profile has been approved and you now have full access to ${variables.company_name || 'Urembo Hub'}.</p>
      <p>You can now:</p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>List your products and services</li>
        <li>Accept orders and bookings</li>
        <li>Process payments through our secure platform</li>
        <li>Connect with clients and other businesses</li>
        <li>Access advanced analytics and reporting</li>
      </ul>
      <p>Welcome to the community! We're excited to see your business grow with us.</p>
    `,
    cta_button: {
      text: 'Access Dashboard',
      url: `${variables.base_url || 'https://urembohub.com'}/dashboard`
    },
    variables
  });
};

// Profile Rejected
export const generateProfileRejectedTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Profile Review Update Required',
    preheader: 'Additional information needed for approval',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Thank you for your interest in joining ${variables.company_name || 'Urembo Hub'} as a business partner.</p>
      <p>After reviewing your profile, we need some additional information before we can approve your account:</p>
      <div style="background-color: hsl(0, 84.2%, 60.2%, 0.1); padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid hsl(0, 84.2%, 60.2%);">
        <p style="margin: 0; font-weight: 500;">Reason for review:</p>
        <p style="margin: 5px 0 0 0;">${variables.rejection_reason || 'Please contact support for details'}</p>
      </div>
      <p>Please update your profile with the required information and resubmit for review. Our team will review your updated application within 24-48 hours.</p>
    `,
    cta_button: {
      text: 'Update Profile',
      url: `${variables.base_url || 'https://urembohub.com'}/onboarding`
    },
    variables
  });
};

// Payment Details Missing
export const generatePaymentDetailsMissingTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Payment Setup Required',
    preheader: 'Complete your payment setup to start earning',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Your business profile is approved, but we notice you haven't set up your payment details yet.</p>
      <p>To start receiving payments for your products and services, please complete your payment setup:</p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li>Add your bank account or payment method</li>
        <li>Verify your payment information</li>
        <li>Set up automatic payouts</li>
      </ul>
      <p>This is a quick process that takes just a few minutes, and once completed, you'll be able to start earning immediately.</p>
    `,
    cta_button: {
      text: 'Setup Payment Details',
      url: variables.payment_setup_url || `${variables.base_url || 'https://urembohub.com'}/payment-setup`
    },
    variables
  });
};

// KYC Document Status Update
export const generateKYCStatusUpdateTemplate = (variables: EmailVariables): string => {
  const isApproved = variables.kyc_status === 'approved';
  const isRejected = variables.kyc_status === 'rejected';
  
  return generateBaseEmailHTML({
    title: `KYC Documents ${isApproved ? 'Approved' : isRejected ? 'Need Review' : 'Under Review'}`,
    preheader: `Your identity verification is ${variables.kyc_status || 'being processed'}`,
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We have an update on your KYC (Know Your Customer) document verification:</p>
      <div style="background-color: ${isApproved ? 'hsl(142, 76%, 36%, 0.1)' : isRejected ? 'hsl(0, 84.2%, 60.2%, 0.1)' : 'hsl(222.2, 47.4%, 11.2%, 0.1)'}; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid ${isApproved ? 'hsl(142, 76%, 36%)' : isRejected ? 'hsl(0, 84.2%, 60.2%)' : 'hsl(222.2, 47.4%, 11.2%)'};">
        <p style="margin: 0; font-weight: 500;">Status: ${variables.kyc_status?.toUpperCase() || 'PENDING'}</p>
        ${isRejected ? `<p style="margin: 5px 0 0 0;">Reason: ${variables.rejection_reason || 'Please contact support for details'}</p>` : ''}
      </div>
      ${isApproved ? 
        '<p>Congratulations! Your identity has been verified. You now have full access to all platform features including higher transaction limits.</p>' :
        isRejected ?
        '<p>Please review the feedback above and resubmit your documents. Our team will review your updated submission within 24-48 hours.</p>' :
        '<p>Your documents are currently being reviewed by our team. We\'ll notify you once the verification is complete.</p>'
      }
    `,
    cta_button: isRejected ? {
      text: 'Resubmit Documents',
      url: `${variables.base_url || 'https://urembohub.com'}/kyc`
    } : {
      text: 'View Account Status',
      url: `${variables.base_url || 'https://urembohub.com'}/profile`
    },
    variables
  });
};

// Template registry for onboarding emails
export const onboardingTemplates = {
  'onboarding-account-created': generateAccountCreatedTemplate,
  'onboarding-profile-approved': generateProfileApprovedTemplate,
  'onboarding-profile-rejected': generateProfileRejectedTemplate,
  'onboarding-payment-missing': generatePaymentDetailsMissingTemplate,
  'onboarding-kyc-update': generateKYCStatusUpdateTemplate,
};