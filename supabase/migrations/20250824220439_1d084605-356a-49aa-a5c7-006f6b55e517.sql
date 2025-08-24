-- Update Paystack provider settings to support KES currency
UPDATE payment_provider_settings 
SET supported_currencies = '{USD, NGN, GHS, KES}'
WHERE provider = 'paystack';