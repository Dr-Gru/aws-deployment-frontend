-- Insert default guest checkout setting if it doesn't exist
INSERT INTO cms_settings (setting_key, setting_value, setting_type, description, is_active)
VALUES ('allow_checkout_without_login', 'true', 'boolean', 'Allow users to checkout without creating an account', true)
ON CONFLICT (setting_key) DO NOTHING;