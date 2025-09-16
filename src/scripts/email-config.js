/**
 * Email Testing Configuration
 * 
 * Copy this file to email-config.local.js and update with your actual values
 */

module.exports = {
  // Supabase Configuration
  SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'your-supabase-project-url',
  SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key',
  
  // Resend API Key
  RESEND_API_KEY: process.env.RESEND_API_KEY || 'your-resend-api-key',
  
  // Test Configuration
  TEST_EMAIL: 'pablocasso20@gmail.com',
  TEST_USER_NAME: 'Pablo Casso',
  TEST_BASE_URL: 'https://urembohub.com',
  
  // Email Settings
  FROM_EMAIL: 'noreply@urembohub.com',
  FROM_NAME: 'Urembo Hub',
  REPLY_TO: 'support@urembohub.com'
};
