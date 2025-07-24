-- Drop the problematic admin policy that causes infinite recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Create a security definer function to check user role without recursion
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Create a new policy that allows users to view their own profile
-- and admins to view all profiles using the security definer function
CREATE POLICY "Users can view profiles based on permissions"
ON public.profiles
FOR SELECT
USING (
  id = auth.uid() OR public.get_current_user_role() = 'admin'::user_role
);