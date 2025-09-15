/**
 * Email Testing Setup Script
 * 
 * This script helps you set up email testing by checking your configuration
 * and providing instructions.
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Email Testing Setup');
console.log('=' .repeat(40));

// Check if config file exists
const configPath = path.join(__dirname, 'email-config.js');
const localConfigPath = path.join(__dirname, 'email-config.local.js');

if (!fs.existsSync(localConfigPath)) {
  console.log('📝 Creating local configuration file...');
  
  const localConfig = `/**
 * Local Email Testing Configuration
 * 
 * Update these values with your actual configuration
 */

module.exports = {
  // Supabase Configuration
  SUPABASE_URL: '${process.env.VITE_SUPABASE_URL || 'your-supabase-project-url'}',
  SUPABASE_ANON_KEY: '${process.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key'}',
  
  // Resend API Key
  RESEND_API_KEY: '${process.env.RESEND_API_KEY || 'your-resend-api-key'}',
  
  // Test Configuration
  TEST_EMAIL: 'pablocasso20@gmail.com',
  TEST_USER_NAME: 'Pablo Casso',
  TEST_BASE_URL: 'https://urembohub.com',
  
  // Email Settings
  FROM_EMAIL: 'noreply@urembohub.com',
  FROM_NAME: 'Urembo Hub',
  REPLY_TO: 'support@urembohub.com'
};`;

  fs.writeFileSync(localConfigPath, localConfig);
  console.log('✅ Created email-config.local.js');
} else {
  console.log('✅ Local configuration file already exists');
}

// Check dependencies
console.log('\n📦 Checking dependencies...');

const packageJsonPath = path.join(__dirname, '../../package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const requiredDeps = ['@supabase/supabase-js', 'resend'];
const missingDeps = requiredDeps.filter(dep => !packageJson.dependencies[dep]);

if (missingDeps.length > 0) {
  console.log('❌ Missing dependencies:', missingDeps.join(', '));
  console.log('Run: npm install ' + missingDeps.join(' '));
} else {
  console.log('✅ All required dependencies are installed');
}

// Check environment variables
console.log('\n🔧 Checking environment variables...');

const envVars = {
  'VITE_SUPABASE_URL': process.env.VITE_SUPABASE_URL,
  'VITE_SUPABASE_ANON_KEY': process.env.VITE_SUPABASE_ANON_KEY,
  'RESEND_API_KEY': process.env.RESEND_API_KEY
};

let missingEnvVars = [];
Object.entries(envVars).forEach(([key, value]) => {
  if (!value || value.includes('your-')) {
    missingEnvVars.push(key);
    console.log(`❌ ${key}: Not set or using placeholder value`);
  } else {
    console.log(`✅ ${key}: Set`);
  }
});

if (missingEnvVars.length > 0) {
  console.log('\n⚠️  Missing environment variables:');
  missingEnvVars.forEach(key => {
    console.log(`   - ${key}`);
  });
  console.log('\n📝 To set environment variables:');
  console.log('   1. Create a .env file in your project root');
  console.log('   2. Add your environment variables');
  console.log('   3. Or update email-config.local.js directly');
}

console.log('\n🎯 Ready to test emails!');
console.log('\nAvailable commands:');
console.log('  npm run test:emails              # Test all emails');
console.log('  npm run test:emails:auth         # Test authentication emails');
console.log('  npm run test:emails:onboarding   # Test onboarding emails (includes KYC)');
console.log('  npm run test:emails:admin        # Test admin emails (includes disputePending)');
console.log('  npm run test:emails:orders       # Test order emails');
console.log('  npm run test:emails:bookings     # Test booking emails');
console.log('  npm run test:emails:payments     # Test payment emails');

console.log('\n📧 Test emails will be sent to: pablocasso20@gmail.com');
console.log('\n🔗 For browser testing, visit: http://localhost:8080/email-test.html');

if (missingEnvVars.length === 0 && missingDeps.length === 0) {
  console.log('\n✅ Everything looks good! You can start testing emails now.');
} else {
  console.log('\n⚠️  Please fix the issues above before testing emails.');
}
