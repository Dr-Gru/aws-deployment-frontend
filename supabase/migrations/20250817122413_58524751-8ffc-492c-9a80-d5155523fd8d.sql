-- Make created_by_role optional for inserts since trigger sets it automatically
ALTER TABLE public.products ALTER COLUMN created_by_role DROP NOT NULL;

-- Update the trigger to ensure it always sets the role even if it's null
CREATE OR REPLACE FUNCTION public.set_product_created_by_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role_val public.user_role;
BEGIN
  -- Only set created_by_role if it's null (not provided)
  IF NEW.created_by_role IS NULL THEN
    -- Get the role of the user creating the product
    SELECT role INTO user_role_val
    FROM public.profiles 
    WHERE id = auth.uid();
    
    -- Set created_by_role based on user's role
    NEW.created_by_role := user_role_val;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';