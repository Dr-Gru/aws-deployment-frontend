-- Insert Paystack payment provider settings
INSERT INTO payment_provider_settings (provider, is_active, supported_currencies, configuration)
VALUES (
  'paystack',
  true,
  ARRAY['NGN', 'USD', 'GHS', 'ZAR'],
  '{
    "name": "Paystack",
    "description": "Accept payments via Paystack for Nigeria, Ghana, and South Africa",
    "test_mode": true
  }'::jsonb
) ON CONFLICT (provider) DO UPDATE SET
  is_active = EXCLUDED.is_active,
  supported_currencies = EXCLUDED.supported_currencies,
  configuration = EXCLUDED.configuration;