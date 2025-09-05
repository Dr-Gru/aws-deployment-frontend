import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Percent, ShoppingCart } from 'lucide-react';
import { useFlashSales } from '@/hooks/useFlashSales';
import { formatPrice } from '@/utils/formatPrice';

export const FlashSalesSection = () => {
  const { getActiveFlashSales, loading } = useFlashSales();
  const [activeFlashSales, setActiveFlashSales] = useState<any[]>([]);

  useEffect(() => {
    const sales = getActiveFlashSales();
    setActiveFlashSales(sales.slice(0, 6)); // Show up to 6 flash sales
  }, [getActiveFlashSales]);

  // Re-fetch flash sales periodically to show newly created ones
  useEffect(() => {
    const interval = setInterval(() => {
      const sales = getActiveFlashSales();
      setActiveFlashSales(sales.slice(0, 6));
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [getActiveFlashSales]);

  if (loading || activeFlashSales.length === 0) return null;

  return (
    <section className="py-12 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">⚡ Flash Sales</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Limited time offers with incredible discounts. Don't miss out!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeFlashSales.map((sale) => (
            <Card key={sale.id} className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-3 right-3 z-10">
                <Badge variant="destructive" className="bg-red-500 text-white">
                  <Percent className="h-3 w-3 mr-1" />
                  {sale.discount_value}% OFF
                </Badge>
              </div>
              
              {sale.image_url && (
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={sale.image_url} 
                    alt={sale.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}

              <CardHeader>
                <CardTitle className="text-lg">{sale.title}</CardTitle>
                {sale.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {sale.description}
                  </p>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>
                      Ends {new Date(sale.end_date).toLocaleDateString()}
                    </span>
                  </div>
                  {sale.stock_remaining && (
                    <span className="text-sm text-orange-600 font-medium">
                      {sale.stock_remaining} left
                    </span>
                  )}
                </div>

                {sale.items && sale.items.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Featured Items:</p>
                    <div className="space-y-1">
                      {sale.items.slice(0, 2).map((item: any) => {
                        const product = item.product || item.service;
                        return (
                          <div key={item.id} className="flex justify-between items-center text-sm">
                            <span className="truncate">{product?.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground line-through">
                                {formatPrice(item.original_price)}
                              </span>
                              <span className="font-semibold text-red-600">
                                {formatPrice(item.sale_price)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Button className="w-full group-hover:bg-red-500 transition-colors">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Shop Flash Sale
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};