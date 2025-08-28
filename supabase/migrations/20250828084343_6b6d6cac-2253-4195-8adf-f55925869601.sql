-- Get all orders for dashboard analysis
SELECT 
  o.id,
  o.user_id,
  o.status,
  o.total_amount,
  o.currency,
  o.created_at,
  COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.user_id, o.status, o.total_amount, o.currency, o.created_at
ORDER BY o.created_at DESC
LIMIT 10;