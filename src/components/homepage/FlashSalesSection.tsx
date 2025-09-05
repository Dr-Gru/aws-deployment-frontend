import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Percent, ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { useFlashSales } from '@/hooks/useFlashSales';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { Link } from 'react-router-dom';

export const FlashSalesSection = () => {
  const { getActiveFlashSales, loading } = useFlashSales();
  const { formatPrice } = useGlobalCurrency();
  const [activeFlashSales, setActiveFlashSales] = useState<any[]>([]);

  useEffect(() => {
    const sales = getActiveFlashSales();
    setActiveFlashSales(sales.slice(0, 8)); // Show up to 8 flash sales in 2 rows
  }, [getActiveFlashSales]);

  // Re-fetch flash sales periodically to show newly created ones
  useEffect(() => {
    const interval = setInterval(() => {
      const sales = getActiveFlashSales();
      setActiveFlashSales(sales.slice(0, 8));
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [getActiveFlashSales]);

  // Always show the section, even if no sales
  const calculateTimeLeft = (endDate: string) => {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const distance = end - now;

    if (distance <= 0) return 'Ended';

    const hours = Math.floor(distance / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    
    return `${hours}h ${minutes}m`;
  };

  return (
    <section className="py-16 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">⚡ Flash Sales</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Limited time offers with incredible discounts. Don't miss out!
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-muted rounded-t-lg"></div>
                <CardContent className="p-4 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : activeFlashSales.length === 0 ? (
          <Card>
            <CardContent className="text-center py-16">
              <div className="text-6xl mb-6">⚡</div>
              <h3 className="text-2xl font-semibold mb-4">No Flash Sales Active</h3>
              <p className="text-lg text-muted-foreground mb-6">
                Check back later for exciting flash deals from our partners!
              </p>
              <Button asChild>
                <Link to="/shop">
                  Browse Products Instead
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Flash Sales Carousel - 2 Rows */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {activeFlashSales.map((sale) => (
                <Card key={sale.id} className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-red-200/50">
                  <div className="relative overflow-hidden">
                    <img 
                      src={sale.image_url || "/api/placeholder/300/200"} 
                      alt={sale.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    
                    {/* Discount Badge */}
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-red-500 text-white font-bold">
                        <Percent className="h-3 w-3 mr-1" />
                        {sale.discount_value}{sale.discount_type === 'percentage' ? '%' : ' OFF'}
                      </Badge>
                    </div>
                    
                    {/* Timer */}
                    <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-xs font-medium">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {calculateTimeLeft(sale.end_date)}
                    </div>

                    {/* Stock Alert */}
                    {sale.stock_remaining && sale.stock_remaining <= 10 && (
                      <div className="absolute bottom-3 left-3">
                        <Badge variant="destructive" className="text-xs animate-pulse">
                          Only {sale.stock_remaining} left!
                        </Badge>
                      </div>
                    )}

                    {/* Rating */}
                    <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1">
                      <div className="flex items-center gap-1 text-xs">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">4.8</span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg mb-1 group-hover:text-red-600 transition-colors line-clamp-1">
                        {sale.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{sale.partner?.business_name}</p>
                    </div>

                    {/* Price Display */}
                    {sale.items && sale.items.length > 0 && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-bold text-red-600">
                            {formatPrice(sale.items[0].sale_price)}
                          </span>
                          <span className="text-sm text-muted-foreground line-through">
                            {formatPrice(sale.items[0].original_price)}
                          </span>
                        </div>
                        <div className="text-sm text-green-600 font-medium">
                          Save {formatPrice(sale.items[0].original_price - sale.items[0].sale_price)}
                        </div>
                      </div>
                    )}

                    {/* Multi-item indicator */}
                    {sale.items && sale.items.length > 1 && (
                      <p className="text-xs text-muted-foreground">
                        +{sale.items.length - 1} more items in this sale
                      </p>
                    )}

                    <Button className="w-full bg-red-500 hover:bg-red-600 text-white">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Shop Flash Sale
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* View More CTA */}
            <div className="text-center">
              <Button asChild size="lg" variant="outline" className="border-red-200 hover:bg-red-50">
                <Link to="/flash-sales">
                  View All Flash Sales
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};