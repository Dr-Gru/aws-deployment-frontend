-- First, drop the problematic policy that's causing infinite recursion
DROP POLICY IF EXISTS "Retailers can view manufacturer profiles for restock" ON public.profiles;

-- Create a security definer function to get current user role without recursion
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Create a new policy using the function to avoid recursion
CREATE POLICY "Retailers can view manufacturer profiles for restock" 
ON public.profiles 
FOR SELECT 
USING (
  role = 'manufacturer' AND 
  public.get_current_user_role() = 'retailer'
);