-- Update Paystack supported currencies to only include USD (which is typically enabled by default)
UPDATE payment_provider_settings 
SET supported_currencies = ARRAY['USD']
WHERE provider = 'paystack' AND is_active = true;

-- Also update the default currency to USD since NGN is not enabled on your Paystack account
UPDATE cms_settings 
SET setting_value = 'USD'
WHERE setting_key = 'default_currency' AND is_active = true;