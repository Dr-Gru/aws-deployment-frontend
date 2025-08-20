import { EmailVariables } from '../types';
import { generateBaseEmailHTML } from '../base-template';

// Welcome Email
export const generateWelcomeEmail = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: `Welcome to ${variables.company_name || 'Urembo Hub'}!`,
    preheader: 'Get started with your new account',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Welcome to ${variables.company_name || 'Urembo Hub'}! We're excited to have you join our community of beauty and wellness professionals.</p>
      <p>Your account has been successfully created. You can now access all our features and start connecting with clients, vendors, and partners.</p>
      <p>If you have any questions or need assistance getting started, our support team is here to help.</p>
    `,
    cta_button: {
      text: 'Get Started',
      url: `${variables.base_url || 'https://urembohub.com'}/dashboard`
    },
    variables
  });
};

// Email Verification
export const generateVerifyEmailTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Verify Your Email Address',
    preheader: 'Please verify your email to complete your account setup',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>Thank you for signing up with ${variables.company_name || 'Urembo Hub'}! To complete your account setup, please verify your email address.</p>
      <p>Click the button below to verify your email and activate your account:</p>
      <p><strong>This verification link will expire in 24 hours.</strong></p>
    `,
    cta_button: {
      text: 'Verify Email Address',
      url: variables.verification_url || '#'
    },
    variables
  });
};

// Password Reset
export const generatePasswordResetTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Reset Your Password',
    preheader: 'Reset your password securely',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We received a request to reset your password for your ${variables.company_name || 'Urembo Hub'} account.</p>
      <p>Click the button below to create a new password:</p>
      <p><strong>If you didn't request this password reset, please ignore this email or contact support if you have concerns.</strong></p>
      <p>This password reset link will expire in 1 hour for security purposes.</p>
    `,
    cta_button: {
      text: 'Reset Password',
      url: variables.reset_password_url || '#'
    },
    variables
  });
};

// Password Change Confirmation
export const generatePasswordChangeConfirmationTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Password Changed Successfully',
    preheader: 'Your password has been updated',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>This is a confirmation that your password for ${variables.company_name || 'Urembo Hub'} has been successfully changed.</p>
      <p><strong>When:</strong> ${new Date().toLocaleString()}</p>
      <p>If you made this change, no further action is required.</p>
      <p><strong>If you did not make this change,</strong> please contact our support team immediately as your account may be compromised.</p>
    `,
    cta_button: {
      text: 'Contact Support',
      url: `mailto:${variables.support_email || 'support@urembohub.com'}`
    },
    variables
  });
};

// Suspicious Login Alert
export const generateSuspiciousLoginTemplate = (variables: EmailVariables): string => {
  return generateBaseEmailHTML({
    title: 'Security Alert: Unusual Login Activity',
    preheader: 'We detected a login from an unusual location',
    content: `
      <p>Hi ${variables.user_name || 'there'},</p>
      <p>We detected a login to your ${variables.company_name || 'Urembo Hub'} account from an unusual location:</p>
      <div style="background-color: hsl(210, 40%, 96.1%); padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0;"><strong>IP Address:</strong> ${variables.login_ip || 'Not available'}</p>
        <p style="margin: 5px 0 0 0;"><strong>Location:</strong> ${variables.login_location || 'Not available'}</p>
        <p style="margin: 5px 0 0 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
      </div>
      <p>If this was you, you can safely ignore this email.</p>
      <p><strong>If this wasn't you,</strong> please secure your account immediately by changing your password and reviewing your account activity.</p>
    `,
    cta_button: {
      text: 'Secure My Account',
      url: `${variables.base_url || 'https://urembohub.com'}/security`
    },
    variables
  });
};

// Template registry for authentication emails
export const authenticationTemplates = {
  'auth-welcome': generateWelcomeEmail,
  'auth-verify-email': generateVerifyEmailTemplate,
  'auth-password-reset': generatePasswordResetTemplate,
  'auth-password-changed': generatePasswordChangeConfirmationTemplate,
  'auth-suspicious-login': generateSuspiciousLoginTemplate,
};