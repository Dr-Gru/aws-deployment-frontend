import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShoppingCart, Plus, Minus, X, Tag, Zap } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useCart } from '@/hooks/useCart';
import { supabase } from '@/integrations/supabase/client';

interface LiveProduct {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  discount_percentage?: number;
  stock_quantity: number;
}

interface LiveShoppingMiniCartProps {
  sessionId: string;
  className?: string;
}

export const LiveShoppingMiniCart: React.FC<LiveShoppingMiniCartProps> = ({
  sessionId,
  className = ''
}) => {
  const { toast } = useToast();
  const { items, addItem, updateQuantity, removeItem, totalAmount, totalItems } = useCart();
  const [featuredProducts, setFeaturedProducts] = useState<LiveProduct[]>([]);
  const [currentSpotlight, setCurrentSpotlight] = useState<LiveProduct | null>(null);
  const [stockUpdates, setStockUpdates] = useState<Record<string, number>>({});
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Fetch featured products for this session
    fetchFeaturedProducts();

    // Set up real-time subscription for product updates
    const productChannel = supabase
      .channel(`live_session_products_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_session_products',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' && payload.new.is_currently_featured) {
            fetchFeaturedProducts();
          }
        }
      )
      .subscribe();

    // Set up stock updates subscription
    const stockChannel = supabase
      .channel(`product_stock_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'products'
        },
        (payload) => {
          if (payload.new) {
            setStockUpdates(prev => ({
              ...prev,
              [payload.new.id]: payload.new.stock_quantity
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(productChannel);
      supabase.removeChannel(stockChannel);
    };
  }, [sessionId]);

  const fetchFeaturedProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('live_session_products')
        .select('*')
        .eq('session_id', sessionId)
        .order('featured_at', { ascending: false });

      if (error) throw error;

      // Fetch product details separately
      const productIds = data.map(item => item.product_id);
      const { data: products } = await supabase
        .from('products')
        .select('id, name, price, image_url, stock_quantity, currency')
        .in('id', productIds);

      const productMap = products?.reduce((acc, product) => {
        acc[product.id] = product;
        return acc;
      }, {} as Record<string, any>) || {};

      const enrichedProducts = data
        .filter(item => productMap[item.product_id])
        .map(item => ({
          id: item.product_id,
          name: productMap[item.product_id].name,
          price: productMap[item.product_id].price,
          image_url: productMap[item.product_id].image_url,
          stock_quantity: productMap[item.product_id].stock_quantity,
          discount_percentage: item.discount_percentage || 0,
          is_currently_featured: item.is_currently_featured
        }));

      setFeaturedProducts(enrichedProducts);

      // Set current spotlight
      const spotlight = enrichedProducts.find(p => p.is_currently_featured);
      setCurrentSpotlight(spotlight || null);

    } catch (error) {
      console.error('Error fetching featured products:', error);
    }
  };

  const addToCartWithDiscount = async (product: LiveProduct) => {
    try {
      const discountedPrice = product.discount_percentage 
        ? product.price * (1 - product.discount_percentage / 100)
        : product.price;

      addItem({
        id: product.id,
        name: product.name,
        price: discountedPrice,
        currency: 'USD',
        image_url: product.image_url,
        type: 'product'
      });

      // Track analytics
      await supabase
        .from('live_session_analytics')
        .insert({
          session_id: sessionId,
          metric_type: 'product_added_to_cart',
          metric_value: 1,
          additional_data: { product_id: product.id }
        });

      // Update product click count
      const { data: currentProduct } = await supabase
        .from('live_session_products')
        .select('cart_additions')
        .eq('session_id', sessionId)
        .eq('product_id', product.id)
        .single();
      
      await supabase
        .from('live_session_products')
        .update({
          cart_additions: (currentProduct?.cart_additions || 0) + 1
        })
        .eq('session_id', sessionId)
        .eq('product_id', product.id);

      toast({
        title: "Added to cart!",
        description: `${product.name} has been added to your cart${
          product.discount_percentage ? ` with ${product.discount_percentage}% live discount!` : ''
        }`,
      });

    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Failed to add to cart",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  const getStockForProduct = (productId: string, originalStock: number) => {
    return stockUpdates[productId] ?? originalStock;
  };

  const formatPrice = (price: number, originalPrice?: number) => {
    if (originalPrice && originalPrice > price) {
      return (
        <div className="flex items-center gap-2">
          <span className="text-primary font-bold">${price.toFixed(2)}</span>
          <span className="text-muted-foreground line-through text-sm">${originalPrice.toFixed(2)}</span>
        </div>
      );
    }
    return <span className="font-bold">${price.toFixed(2)}</span>;
  };

  if (!isExpanded && totalItems === 0 && !currentSpotlight) {
    return (
      <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
        <Button
          onClick={() => setIsExpanded(true)}
          className="rounded-full h-12 w-12 bg-primary hover:bg-primary/90 shadow-lg"
        >
          <ShoppingCart className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      <Card className="w-80 max-h-96 shadow-lg">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="font-semibold">Live Cart</span>
              {totalItems > 0 && (
                <Badge variant="secondary">{totalItems}</Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-0">
          <div className="space-y-4">
            {/* Current Spotlight */}
            {currentSpotlight && (
              <div className="p-3 border-2 border-primary/20 rounded-lg bg-primary/5">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Now Featured</span>
                  {currentSpotlight.discount_percentage > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {currentSpotlight.discount_percentage}% OFF
                    </Badge>
                  )}
                </div>
                <div className="flex gap-3">
                  {currentSpotlight.image_url && (
                    <img
                      src={currentSpotlight.image_url}
                      alt={currentSpotlight.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{currentSpotlight.name}</h4>
                    <div className="text-sm">
                      {formatPrice(
                        currentSpotlight.discount_percentage 
                          ? currentSpotlight.price * (1 - currentSpotlight.discount_percentage / 100)
                          : currentSpotlight.price,
                        currentSpotlight.discount_percentage ? currentSpotlight.price : undefined
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Stock: {getStockForProduct(currentSpotlight.id, currentSpotlight.stock_quantity)}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => addToCartWithDiscount(currentSpotlight)}
                    disabled={getStockForProduct(currentSpotlight.id, currentSpotlight.stock_quantity) === 0}
                    className="self-start"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}

            {/* Cart Items */}
            {totalItems > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2">Your Cart</h4>
                <ScrollArea className="max-h-32">
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <div className="flex-1 min-w-0">
                          <div className="truncate font-medium">{item.name}</div>
                          <div className="text-muted-foreground">
                            ${item.price.toFixed(2)} x {item.quantity}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-6 w-6 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-6 w-6 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between items-center font-medium">
                    <span>Total:</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <Button className="w-full mt-2" size="sm">
                    Checkout
                  </Button>
                </div>
              </div>
            )}

            {/* Featured Products (if no spotlight) */}
            {!currentSpotlight && featuredProducts.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                  <Tag className="h-3 w-3" />
                  Featured Products
                </h4>
                <ScrollArea className="max-h-32">
                  <div className="space-y-2">
                    {featuredProducts.slice(0, 3).map((product) => (
                      <div key={product.id} className="flex items-center gap-2 p-2 border rounded">
                        {product.image_url && (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-8 h-8 object-cover rounded"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="truncate text-sm font-medium">{product.name}</div>
                          <div className="text-xs">
                            {formatPrice(
                              product.discount_percentage 
                                ? product.price * (1 - product.discount_percentage / 100)
                                : product.price,
                              product.discount_percentage ? product.price : undefined
                            )}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => addToCartWithDiscount(product)}
                          disabled={getStockForProduct(product.id, product.stock_quantity) === 0}
                          className="h-6 w-6 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};