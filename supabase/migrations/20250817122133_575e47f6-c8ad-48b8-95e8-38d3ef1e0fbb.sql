-- Fix security warning by setting search_path for the function
CREATE OR REPLACE FUNCTION public.set_product_created_by_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role_val public.user_role;
BEGIN
  -- Get the role of the user creating the product
  SELECT role INTO user_role_val
  FROM public.profiles 
  WHERE id = auth.uid();
  
  -- Set created_by_role based on user's role
  NEW.created_by_role := user_role_val;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';