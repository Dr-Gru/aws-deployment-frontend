-- Update the handle_new_user function to properly handle roles from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role)
  );
  RETURN NEW;
END;
$$;

-- Update existing profiles with correct roles based on email
UPDATE profiles SET role = 'admin' WHERE email = 'admin@urembo.com';
UPDATE profiles SET role = 'admin' WHERE email = 'admin@urembohub.com';
UPDATE profiles SET role = 'vendor' WHERE email = 'vendor@urembo.com';
UPDATE profiles SET role = 'vendor' WHERE email = 'vendor@urembohub.com';
UPDATE profiles SET role = 'retailer' WHERE email = 'retailer@urembohub.com';

-- Create the trigger if it doesn't exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();