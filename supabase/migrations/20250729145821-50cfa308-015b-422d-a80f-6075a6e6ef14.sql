-- Update the handle_new_user function to store business_phone from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Insert into profiles, handling potential conflicts
  INSERT INTO public.profiles (id, email, full_name, role, business_name, business_phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'client'::public.user_role),
    NEW.raw_user_meta_data->>'business_name',
    NEW.raw_user_meta_data->>'business_phone'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = NEW.email,
    full_name = COALESCE(NEW.raw_user_meta_data->>'full_name', profiles.full_name),
    role = COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, profiles.role),
    business_name = COALESCE(NEW.raw_user_meta_data->>'business_name', profiles.business_name),
    business_phone = COALESCE(NEW.raw_user_meta_data->>'business_phone', profiles.business_phone),
    updated_at = now();
    
  RETURN NEW;
END;
$$;