-- Insert default onboarding requirements for business roles
INSERT INTO public.onboarding_requirements (role, label, field_type, is_mandatory, description, placeholder, position, is_active) VALUES
-- Vendor requirements
('vendor', 'Business License Number', 'text', true, 'Provide your business license registration number', 'e.g., BL123456789', 1, true),
('vendor', 'Business Address', 'text', true, 'Complete business address for verification', 'Street, City, Country', 2, true),
('vendor', 'Business Description', 'textarea', true, 'Describe your business and services offered', 'Tell us about your business...', 3, true),
('vendor', 'Identity Document', 'file', true, 'Upload a copy of your national ID or passport', null, 4, true),

-- Retailer requirements  
('retailer', 'Store License Number', 'text', true, 'Provide your retail store license number', 'e.g., SL123456789', 1, true),
('retailer', 'Store Address', 'text', true, 'Physical store address for verification', 'Street, City, Country', 2, true),
('retailer', 'Business Registration Certificate', 'file', true, 'Upload business registration certificate', null, 3, true),
('retailer', 'Product Categories', 'select', false, 'Main product categories you will sell', null, 4, true),

-- Manufacturer requirements
('manufacturer', 'Manufacturing License', 'text', true, 'Manufacturing license registration number', 'e.g., ML123456789', 1, true),
('manufacturer', 'Factory Address', 'text', true, 'Complete factory/manufacturing facility address', 'Street, City, Country', 2, true),
('manufacturer', 'Quality Certifications', 'file', false, 'Upload quality management certificates (ISO, etc.)', null, 3, true),
('manufacturer', 'Product Categories', 'textarea', true, 'List the product categories you manufacture', 'Cosmetics, Skincare, etc.', 4, true)

ON CONFLICT (id) DO NOTHING;

-- Update the select options for product categories
UPDATE public.onboarding_requirements 
SET select_options = '["Beauty & Cosmetics", "Skincare", "Hair Care", "Body Care", "Health & Wellness", "Fashion Accessories"]'::jsonb
WHERE label = 'Product Categories' AND field_type = 'select';