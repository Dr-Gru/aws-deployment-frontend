-- Set KES as the default currency
UPDATE admin_currency_settings 
SET is_default = false 
WHERE is_default = true;

UPDATE admin_currency_settings 
SET is_default = true 
WHERE currency_code = 'KES';