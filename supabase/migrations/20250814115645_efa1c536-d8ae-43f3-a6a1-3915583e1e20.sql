-- Fix infinite recursion in orders table policies
-- The "Vendors can view orders for their products" policy was causing recursion
-- by referencing orders.id within a policy defined on the orders table

-- First, drop the problematic policy
DROP POLICY IF EXISTS "Vendors can view orders for their products" ON orders;

-- Create a security definer function to check if user can view an order
CREATE OR REPLACE FUNCTION public.can_user_view_order(order_id uuid, user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = order_id 
      AND p.retailer_id = user_id
  );
$$;

-- Create new non-recursive policy using the security definer function
CREATE POLICY "Vendors can view orders for their products"
ON orders
FOR SELECT
USING (public.can_user_view_order(id, auth.uid()));