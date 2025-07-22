-- Create test profiles for all user roles
INSERT INTO profiles (id, email, full_name, role, is_verified, business_name, business_description) VALUES 
('11111111-1111-1111-1111-111111111111', 'admin@urembohub.com', 'Admin User', 'admin', true, NULL, NULL),
('22222222-2222-2222-2222-222222222222', 'vendor@urembohub.com', 'Beauty Vendor Co', 'vendor', true, 'Beauty Vendor Co', 'Premium beauty products supplier'),
('33333333-3333-3333-3333-333333333333', 'retailer@urembohub.com', 'Beauty Retail Store', 'retailer', true, 'Beauty Retail Store', 'Your local beauty destination'),
('44444444-4444-4444-4444-444444444444', 'client@urembohub.com', 'Jane Client', 'client', true, NULL, NULL);

-- Note: You'll need to manually create the auth users in Supabase Auth dashboard or use the signup form