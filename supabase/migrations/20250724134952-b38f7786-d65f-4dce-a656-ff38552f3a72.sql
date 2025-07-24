-- Create mock users for development/testing
-- Note: These users will be created manually in Supabase Auth dashboard
-- This migration creates the profile records that will be linked to the auth users

-- Insert mock profile data for development users
-- These correspond to the demo credentials in LoginForm.tsx
INSERT INTO public.profiles (id, email, full_name, role, is_verified) VALUES
-- Admin user profile (will be linked to manually created auth user)
('550e8400-e29b-41d4-a716-446655440001', 'admin@urembo.com', 'Admin User', 'admin', true),
-- Vendor user profile
('550e8400-e29b-41d4-a716-446655440002', 'vendor@urembo.com', 'Vendor User', 'vendor', true),
-- Retailer user profile
('550e8400-e29b-41d4-a716-446655440003', 'retailer@urembo.com', 'Retailer User', 'retailer', true),
-- Manufacturer user profile  
('550e8400-e29b-41d4-a716-446655440004', 'manufacturer@urembo.com', 'Manufacturer User', 'manufacturer', true),
-- Client user profile
('550e8400-e29b-41d4-a716-446655440005', 'client@urembo.com', 'Client User', 'client', true)
ON CONFLICT (id) DO NOTHING;