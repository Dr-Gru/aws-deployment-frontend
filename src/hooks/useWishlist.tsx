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
      // For now, we'll use localStorage until the wishlist table types are available
      const savedWishlist = localStorage.getItem(`urembo_wishlist_${user.id}`);
      if (savedWishlist) {
        setWishlistItems(JSON.parse(savedWishlist));
      } else {
        setWishlistItems([]);
      }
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
      // For now, use localStorage until wishlist table types are available
      const newItem: WishlistItem = {
        id: `wishlist_${Date.now()}`,
        user_id: user.id,
        item_id: itemId,
        item_type: itemType,
        created_at: new Date().toISOString(),
      };

      const savedWishlist = localStorage.getItem(`urembo_wishlist_${user.id}`);
      let currentItems: WishlistItem[] = savedWishlist ? JSON.parse(savedWishlist) : [];
      
      // Check if item already exists
      const exists = currentItems.some(item => item.item_id === itemId && item.item_type === itemType);
      if (exists) {
        toast({
          title: "Item already in wishlist",
          description: "This item is already in your wishlist",
          variant: "destructive",
        });
        return false;
      }

      currentItems.push(newItem);
      localStorage.setItem(`urembo_wishlist_${user.id}`, JSON.stringify(currentItems));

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
    if (!user) return false;

    try {
      // For now, use localStorage until wishlist table types are available
      const savedWishlist = localStorage.getItem(`urembo_wishlist_${user.id}`);
      let currentItems: WishlistItem[] = savedWishlist ? JSON.parse(savedWishlist) : [];
      
      currentItems = currentItems.filter(item => item.id !== wishlistItemId);
      localStorage.setItem(`urembo_wishlist_${user.id}`, JSON.stringify(currentItems));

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