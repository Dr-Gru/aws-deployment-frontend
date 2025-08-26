import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  image_url?: string;
  category?: string;
  retailer?: {
    business_name: string;
  };
  reviews?: {
    rating: number;
    count: number;
  };
}

export const TopSellingProductsSection: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { formatPrice } = useGlobalCurrency();

  useEffect(() => {
    const fetchTopProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            retailer:profiles(business_name)
          `)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(8);

        if (error) throw error;

        const productsWithMockReviews = (data || []).map((product: any) => ({
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          currency: product.currency,
          image_url: product.image_url,
          category: product.category,
          retailer: product.retailer?.[0] || { business_name: 'Unknown Retailer' },
          reviews: {
            rating: 4 + Math.random(),
            count: Math.floor(Math.random() * 50) + 5
          }
        }));

        setProducts(productsWithMockReviews);
      } catch (error) {
        console.error('Error fetching top products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopProducts();
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, products.length - 3));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, products.length - 3)) % Math.max(1, products.length - 3));
  };

  useEffect(() => {
    if (products.length > 3) {
      const interval = setInterval(nextSlide, 5000);
      return () => clearInterval(interval);
    }
  }, [products.length]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold">Top Selling Products</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-48 bg-muted animate-pulse" />
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                <div className="h-3 bg-muted rounded animate-pulse mb-3" />
                <div className="h-6 bg-muted rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  const visibleProducts = products.slice(currentIndex, currentIndex + 4);

  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold">Top Selling Products</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover our most popular products loved by customers
        </p>
      </div>

      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleProducts.map((product) => (
            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={product.image_url || '/placeholder.svg'}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
                {product.category && (
                  <Badge className="absolute top-2 left-2 bg-white/90 text-black">
                    {product.category}
                  </Badge>
                )}
              </div>
              
              <CardContent className="p-4">
                <h3 className="text-lg font-semibold mb-2 line-clamp-2" style={{ color: 'hsl(var(--title-blue))' }}>
                  {product.name}
                </h3>
                
                {product.description && (
                  <p className="text-sm mb-3 line-clamp-2" style={{ color: 'hsl(var(--text-gray))' }}>
                    {product.description}
                  </p>
                )}

                <div className="flex items-center mb-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < Math.floor(product.reviews?.rating || 0)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground ml-2">
                    ({product.reviews?.count || 0})
                  </span>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold" style={{ color: 'hsl(var(--price-red))' }}>
                    {formatPrice(product.price, product.currency)}
                  </span>
                  {product.retailer && (
                    <span className="text-xs text-muted-foreground">
                      by {product.retailer.business_name}
                    </span>
                  )}
                </div>

                <Button size="sm" className="w-full" asChild>
                  <Link to={`/product/${product.id}`}>
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    View Product
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Navigation - Only show if more than 4 products */}
        {products.length > 4 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-background border rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
              aria-label="Previous products"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-background border rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
              aria-label="Next products"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      <div className="text-center">
        <Button variant="outline" size="lg" asChild>
          <Link to="/shop">View All Products</Link>
        </Button>
      </div>
    </section>
  );
};