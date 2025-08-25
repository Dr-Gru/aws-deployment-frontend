-- Update system default currency from KES to KSH
UPDATE cms_settings 
SET setting_value = 'KSH' 
WHERE setting_key = 'default_currency' AND setting_value = 'KES';