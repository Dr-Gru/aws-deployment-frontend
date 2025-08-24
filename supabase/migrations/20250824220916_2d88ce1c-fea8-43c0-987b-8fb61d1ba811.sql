-- Fix Paystack supported currencies (remove KES since Paystack doesn't support it)
UPDATE payment_provider_settings 
SET supported_currencies = '{USD, NGN, GHS}'
WHERE provider = 'paystack';

-- Ensure M-Pesa is set up for KES currency
INSERT INTO payment_provider_settings (provider, is_active, supported_currencies, configuration)
VALUES ('mpesa', true, '{KES}', '{"name": "M-Pesa", "description": "Mobile money payments for Kenya", "test_mode": true}')
ON CONFLICT (provider) DO UPDATE SET
  is_active = true,
  supported_currencies = '{KES}',
  configuration = '{"name": "M-Pesa", "description": "Mobile money payments for Kenya", "test_mode": true}';