-- Remove the conflicting currency setting from cms_theme_settings
DELETE FROM cms_theme_settings WHERE setting_key = 'default_currency';

-- Ensure we have the correct currency in cms_settings
INSERT INTO cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES ('default_currency', 'NGN', 'text', 'Default currency for the platform', true)
ON CONFLICT (setting_key) 
DO UPDATE SET 
  setting_value = 'NGN',
  is_active = true,
  updated_at = now();