-- Clean up old currency settings and keep only theme-based currency setting
DELETE FROM cms_settings WHERE setting_key = 'global_currency';

-- Make sure we have a default_currency setting with NGN as default
INSERT INTO cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES ('default_currency', 'NGN', 'string', 'Default currency for the platform', true)
ON CONFLICT (setting_key) 
DO UPDATE SET 
  setting_value = 'NGN',
  updated_at = now();