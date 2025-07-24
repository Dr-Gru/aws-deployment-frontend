-- Drop the problematic admin policy that causes infinite recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Create a simple policy that allows users to view their own profile
-- and admins to view all profiles using a security definer function
CREATE OR REPLACE FUNCTION public.can_view_profile(profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  -- Allow users to view their own profile
  SELECT profile_id = auth.uid()
  -- Or allow if the current user is an admin (checked via auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'::user_role
  );
$$;

-- Create a new policy using the security definer function
CREATE POLICY "Users can view profiles based on permissions"
ON public.profiles
FOR SELECT
USING (public.can_view_profile(id));