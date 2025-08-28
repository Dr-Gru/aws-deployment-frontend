import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";


type TopProduct = {
  id: string;
  name: string;
  image_url: string | null;
  salesCount: number;
  revenue: number;
  stock_quantity: number;
};

export function useTopProducts(limit = 5) {
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTopProducts() {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from("order_items")
          .select(
            `
            product_id,
            quantity,
            products (
              id,
              name,
              image_url,
              price,
              stock_quantity
            ),
            orders (
              id,
              status,
              total_amount
            )
          `
          )
          .in("orders.status", [
            "confirmed",
            "processing",
            "shipped",
            "delivered",
          ]); // exclude pending/cancelled

        if (error) throw error;

        if (!data) {
          setTopProducts([]);
          setLoading(false);
          return;
        }

        // Aggregate products
        const productMap: Record<string, TopProduct> = {};

        data.forEach((item) => {
          const product = item.products;
          if (!product) return;

          const productId = product.id;

          if (!productMap[productId]) {
            productMap[productId] = {
              id: product.id,
              name: product.name,
              image_url: product.image_url,
              salesCount: 0,
              revenue: 0,
              stock_quantity: product.stock_quantity ?? 0, // ✅ fixed
            };
          }

          // Ensure numeric
          const price = Number(product.price || 0);
          const quantity = Number(item.quantity || 0);

          productMap[productId].salesCount += quantity;
          productMap[productId].revenue += price * quantity;
        });

        // Sort and limit
        const sorted = Object.values(productMap)
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, limit);

        setTopProducts(sorted);
      } catch (err: any) {
        console.error("Error fetching top products:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTopProducts();
  }, [limit]);

  return { topProducts, loading, error };
}
