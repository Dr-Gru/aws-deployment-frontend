import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface WishlistItem {
  id: string;
  user_id: string;
  item_id: string;
  item_type: 'product' | 'service';
  created_at: string;
  product?: {
    id: string;
    name: string;
    price: number;
    currency: string;
    image_url?: string;
    retailer_id: string;
    stock_quantity: number;
  };
  service?: {
    id: string;
    name: string;
    price: number;
    currency: string;
    image_url?: string;
    vendor_id: string;
    duration_minutes: number;
  };
}

export const useWishlist = () => {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchWishlist = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Note: This assumes a wishlist table exists. If not, we'll create one via migration
      const { data, error } = await supabase
        .from('wishlist')
        .select(`
          *,
          products (
            id,
            name,
            price,
            currency,
            image_url,
            retailer_id,
            stock_quantity
          ),
          services (
            id,
            name,
            price,
            currency,
            image_url,
            vendor_id,
            duration_minutes
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        // Table might not exist yet
        console.warn('Wishlist table not found:', error);
        setWishlistItems([]);
        return;
      }

      setWishlistItems(data || []);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addToWishlist = async (itemId: string, itemType: 'product' | 'service'): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to add items to wishlist",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('wishlist')
        .insert({
          user_id: user.id,
          item_id: itemId,
          item_type: itemType,
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "Item already in wishlist",
            description: "This item is already in your wishlist",
            variant: "destructive",
          });
          return false;
        }
        throw new Error(error.message);
      }

      toast({
        title: "Added to wishlist",
        description: "Item added to your wishlist successfully",
      });

      // Refresh wishlist
      fetchWishlist();
      return true;
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      toast({
        title: "Error",
        description: "Failed to add item to wishlist",
        variant: "destructive",
      });
      return false;
    }
  };

  const removeFromWishlist = async (wishlistItemId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('id', wishlistItemId)
        .eq('user_id', user?.id);

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Removed from wishlist",
        description: "Item removed from your wishlist",
      });

      // Refresh wishlist
      fetchWishlist();
      return true;
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast({
        title: "Error",
        description: "Failed to remove item from wishlist",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    wishlistItems,
    loading,
    fetchWishlist,
    addToWishlist,
    removeFromWishlist,
  };
};