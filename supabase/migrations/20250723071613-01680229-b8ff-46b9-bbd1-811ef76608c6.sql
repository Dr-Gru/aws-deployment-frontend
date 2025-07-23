-- Fix security issues and add manufacturer profile
-- Fix function search path for handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'client')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Fix function search path for update_updated_at_column  
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = '';

-- Insert test manufacturer profile
INSERT INTO profiles (id, email, full_name, role, is_verified, business_name, business_description) VALUES 
('55555555-5555-5555-5555-555555555555', 'manufacturer@urembohub.com', 'Beauty Manufacturer Inc', 'manufacturer', true, 'Beauty Manufacturer Inc', 'Premium beauty products manufacturer');