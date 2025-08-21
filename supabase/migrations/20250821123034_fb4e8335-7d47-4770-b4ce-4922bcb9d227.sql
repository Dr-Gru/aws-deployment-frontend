-- Fix ambiguous column reference by dropping and recreating dependent policy and function
DROP POLICY IF EXISTS "Users can view accessible orders" ON orders;

DROP FUNCTION IF EXISTS public.can_user_view_order(uuid);

-- Recreate the function with proper parameter naming
CREATE OR REPLACE FUNCTION public.can_user_view_order(target_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  user_id_val uuid;
  order_user_id uuid;
  order_client_id uuid;
  order_retailer_id uuid;
  is_admin_user boolean;
BEGIN
  user_id_val := auth.uid();
  
  -- Get order details with explicit table reference
  SELECT o.user_id, o.client_id, o.retailer_id 
  INTO order_user_id, order_client_id, order_retailer_id
  FROM orders o 
  WHERE o.id = target_order_id;
  
  -- Check if user is admin
  SELECT EXISTS(
    SELECT 1 FROM profiles p 
    WHERE p.id = user_id_val AND p.role = 'admin'
  ) INTO is_admin_user;
  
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
      WHERE oi.order_id = target_order_id AND p.retailer_id = user_id_val
    )
  );
END;
$function$;

-- Recreate the policy using the updated function
CREATE POLICY "Users can view accessible orders" ON orders
FOR SELECT USING (can_user_view_order(id));