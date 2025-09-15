import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  itemId: string;
  itemType: 'product' | 'service';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const LikeButton = ({ 
  itemId, 
  itemType, 
  className,
  size = 'md',
  showText = false 
}: LikeButtonProps) => {
  const { user } = useAuth();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if item is in wishlist
  useEffect(() => {
    const isInWishlist = wishlistItems.some(
      item => item.item_id === itemId && item.item_type === itemType
    );
    setIsLiked(isInWishlist);
  }, [wishlistItems, itemId, itemType]);

  const handleLikeToggle = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking like button
    
    if (!user) {
      return;
    }

    setIsLoading(true);
    
    try {
      if (isLiked) {
        // Find the wishlist item to remove
        const wishlistItem = wishlistItems.find(
          item => item.item_id === itemId && item.item_type === itemType
        );
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
        }
      } else {
        await addToWishlist(itemId, itemType);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  if (!user) {
    return null; // Don't show like button for unauthenticated users
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        sizeClasses[size],
        'p-0 hover:bg-transparent',
        isLiked && 'text-red-500 hover:text-red-600',
        !isLiked && 'text-muted-foreground hover:text-red-500',
        className
      )}
      onClick={handleLikeToggle}
      disabled={isLoading}
    >
      <Heart 
        className={cn(
          iconSizes[size],
          isLiked && 'fill-current',
          isLoading && 'animate-pulse'
        )} 
      />
      {showText && (
        <span className="ml-1 text-xs">
          {isLiked ? 'Liked' : 'Like'}
        </span>
      )}
    </Button>
  );
};
