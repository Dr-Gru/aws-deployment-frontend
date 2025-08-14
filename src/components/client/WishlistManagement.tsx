import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWishlist, type WishlistItem } from '@/hooks/useWishlist';
import { useCart } from '@/hooks/useCart';
import { Heart, ShoppingCart, X, Package, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export const WishlistManagement = () => {
  const { wishlistItems, loading, fetchWishlist, removeFromWishlist } = useWishlist();
  const { addItem } = useCart();

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const handleRemoveFromWishlist = async (wishlistItemId: string) => {
    await removeFromWishlist(wishlistItemId);
  };

  const handleAddToCart = (item: WishlistItem) => {
    if (item.product) {
      addItem({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        currency: item.product.currency,
        image_url: item.product.image_url,
        retailer_id: item.product.retailer_id,
        type: 'product',
      });
      
      // Optionally remove from wishlist after adding to cart
      toast({
        title: "Added to cart",
        description: `${item.product.name} has been added to your cart`,
      });
    } else {
      toast({
        title: "Cannot add to cart",
        description: "Services cannot be added to cart. Please book an appointment instead.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Wishlist
          </CardTitle>
          <CardDescription>Your saved items</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-24 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const products = wishlistItems.filter(item => item.item_type === 'product');
  const services = wishlistItems.filter(item => item.item_type === 'service');

  const WishlistItemCard = ({ item }: { item: WishlistItem }) => {
    const isProduct = item.item_type === 'product';
    const itemData = isProduct ? item.product : item.service;
    
    if (!itemData) return null;

    return (
      <div className="border rounded-lg p-4 space-y-3">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
            {itemData.image_url ? (
              <img 
                src={itemData.image_url} 
                alt={itemData.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="flex items-center justify-center">
                {isProduct ? (
                  <Package className="h-6 w-6 text-muted-foreground" />
                ) : (
                  <Clock className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
            )}
          </div>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium">{itemData.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(itemData.price, itemData.currency)}
                </p>
                {isProduct && item.product && (
                  <p className="text-xs text-muted-foreground">
                    Stock: {item.product.stock_quantity} available
                  </p>
                )}
                {!isProduct && item.service && (
                  <p className="text-xs text-muted-foreground">
                    Duration: {item.service.duration_minutes} minutes
                  </p>
                )}
              </div>
              
              <Badge variant="outline" className="text-xs">
                {isProduct ? 'Product' : 'Service'}
              </Badge>
            </div>
            
            <div className="flex gap-2">
              {isProduct ? (
                <Button 
                  size="sm"
                  onClick={() => handleAddToCart(item)}
                  disabled={item.product?.stock_quantity === 0}
                >
                  <ShoppingCart className="h-3 w-3 mr-1" />
                  {item.product?.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
              ) : (
                <Button size="sm" variant="outline">
                  <Clock className="h-3 w-3 mr-1" />
                  Book Appointment
                </Button>
              )}
              
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => handleRemoveFromWishlist(item.id)}
              >
                <X className="h-3 w-3 mr-1" />
                Remove
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5" />
          Wishlist
        </CardTitle>
        <CardDescription>Your saved items</CardDescription>
      </CardHeader>
      <CardContent>
        {wishlistItems.length === 0 ? (
          <div className="text-center py-8">
            <Heart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Your wishlist is empty</p>
            <p className="text-sm text-muted-foreground">Save items you love to find them easily later</p>
          </div>
        ) : (
          <div className="space-y-6">
            {products.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Products ({products.length})
                </h3>
                <div className="space-y-3">
                  {products.map((item) => (
                    <WishlistItemCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
            
            {services.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Services ({services.length})
                </h3>
                <div className="space-y-3">
                  {services.map((item) => (
                    <WishlistItemCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};