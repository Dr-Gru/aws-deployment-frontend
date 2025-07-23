-- Add manufacturer role to the enum
ALTER TYPE public.user_role ADD VALUE 'manufacturer';

-- Update the trigger function to handle manufacturer role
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert test manufacturer profile
INSERT INTO profiles (id, email, full_name, role, is_verified, business_name, business_description) VALUES 
('55555555-5555-5555-5555-555555555555', 'manufacturer@urembohub.com', 'Beauty Manufacturer Inc', 'manufacturer', true, 'Beauty Manufacturer Inc', 'Premium beauty products manufacturer');