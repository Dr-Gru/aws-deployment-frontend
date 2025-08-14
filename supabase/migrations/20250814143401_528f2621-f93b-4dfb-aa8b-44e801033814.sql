-- Add partner section data to CMS settings
INSERT INTO public.cms_settings (setting_key, setting_value, setting_type, description, is_active) VALUES
('partner_section_title', 'Ready to transform your beauty journey', 'text', 'Partner section main title', true),
('partner_section_subtitle', 'Join thousands who have discovered their perfect beauty routine', 'text', 'Partner section subtitle', true),
('partner_section_background_image', '/placeholder.svg', 'text', 'Partner section background image URL', true),
('partner_section_cta1_text', 'Get Started Today', 'text', 'First CTA button text', true),
('partner_section_cta1_link', '/auth', 'text', 'First CTA button link', true),
('partner_section_cta2_text', 'Browse Services', 'text', 'Second CTA button text', true),
('partner_section_cta2_link', '/services', 'text', 'Second CTA button link', true)
ON CONFLICT (setting_key) DO UPDATE SET
setting_value = EXCLUDED.setting_value,
is_active = EXCLUDED.is_active;