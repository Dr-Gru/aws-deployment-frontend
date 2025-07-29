-- Create theme settings for logo management
INSERT INTO public.cms_theme_settings (setting_key, setting_value, setting_type, description, is_active) VALUES
('main_logo', '', 'image', 'Primary logo displayed in desktop header', true),
('sticky_logo', '', 'image', 'Logo for sticky/scrolled header (optional)', true),
('mobile_logo', '', 'image', 'Logo for mobile devices (optional)', true),
('footer_logo', '', 'image', 'Logo displayed in the footer', true),
('primary_color', 'hsl(222.2, 84%, 4.9%)', 'color', 'Main brand color used for buttons, links, and highlights', true),
('secondary_color', 'hsl(210, 40%, 98%)', 'color', 'Background and neutral elements', true),
('accent_color', 'hsl(222.2, 84%, 4.9%)', 'color', 'Hover states and special highlights', true),
('font_size_base', '16px', 'font_size', 'Base font size for the platform', true),
('border_radius', '0.5rem', 'radius', 'Default border radius for components', true),
('theme_mode', 'light', 'mode', 'Theme mode (light or dark)', true)
ON CONFLICT (setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  setting_type = EXCLUDED.setting_type,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active;