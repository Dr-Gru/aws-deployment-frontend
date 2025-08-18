-- Fix infinite recursion in orders RLS policies
-- Create security definer function to check if user can view order
CREATE OR REPLACE FUNCTION public.can_user_view_order(order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_id_val uuid;
  order_user_id uuid;
  order_client_id uuid;
  order_retailer_id uuid;
  is_admin_user boolean;
BEGIN
  user_id_val := auth.uid();
  
  -- Get order details
  SELECT user_id, client_id, retailer_id INTO order_user_id, order_client_id, order_retailer_id
  FROM orders WHERE id = order_id;
  
  -- Check if user is admin
  SELECT EXISTS(SELECT 1 FROM profiles WHERE id = user_id_val AND role = 'admin') INTO is_admin_user;
  
  -- Return true if:
  -- 1. User is admin
  -- 2. User created the order
  -- 3. User is the client
  -- 4. User is the retailer
  -- 5. User is a retailer who has products in the order
  RETURN (
    is_admin_user OR
    order_user_id = user_id_val OR
    order_client_id = user_id_val OR
    order_retailer_id = user_id_val OR
    EXISTS(
      SELECT 1 FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = order_id AND p.retailer_id = user_id_val
    )
  );
END;
$$;

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Retailers can view orders for their products" ON orders;
DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
DROP POLICY IF EXISTS "Clients can view their orders" ON orders;

-- Create new simplified policies using the security definer function
CREATE POLICY "Users can view accessible orders" 
ON orders 
FOR SELECT 
USING (public.can_user_view_order(id));

-- Keep other policies as they are safe
-- Admin policy is already using EXISTS with profiles table
-- System policies use simple true conditions
-- Insert policies use simple auth.uid() checks