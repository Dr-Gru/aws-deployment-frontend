-- Update RLS policy to allow guest orders (user_id can be null)
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;

CREATE POLICY "Users can create orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (
  -- Allow if user is authenticated and matches user_id
  (auth.uid() IS NOT NULL AND user_id = auth.uid()) 
  OR 
  -- Allow guest orders (user_id is null)
  user_id IS NULL
);