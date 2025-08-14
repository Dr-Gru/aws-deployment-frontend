-- Update CMS settings to set default currency to KES
UPDATE cms_settings 
SET setting_value = 'KES', updated_at = NOW()
WHERE setting_key = 'global_currency';

-- If the setting doesn't exist, create it
INSERT INTO cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES ('global_currency', 'KES', 'string', 'Default currency for the entire platform', true)
ON CONFLICT (setting_key) 
DO UPDATE SET 
  setting_value = 'KES',
  updated_at = NOW();