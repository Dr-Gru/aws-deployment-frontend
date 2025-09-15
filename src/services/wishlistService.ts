import { apiClient, ApiResponse } from '@/lib/api';

export interface WishlistItem {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'product' | 'service';
  createdAt: string;
  updatedAt: string;
  product?: {
    id: string;
    name: string;
    price: number;
    currency: string;
    imageUrl?: string;
    retailerId: string;
    stockQuantity: number;
  };
  service?: {
    id: string;
    name: string;
    price: number;
    currency: string;
    imageUrl?: string;
    vendorId: string;
    durationMinutes: number;
  };
}

export interface CreateWishlistItemData {
  itemId: string;
  itemType: 'product' | 'service';
}

class WishlistService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get user's wishlist
  async getWishlist(): Promise<ApiResponse<WishlistItem[]>> {
    this.ensureAuthenticated();
    return apiClient.get<WishlistItem[]>('/wishlist');
  }

  // Add item to wishlist
  async addToWishlist(itemData: CreateWishlistItemData): Promise<ApiResponse<WishlistItem>> {
    this.ensureAuthenticated();
    return apiClient.post<WishlistItem>('/wishlist', itemData);
  }

  // Remove item from wishlist
  async removeFromWishlist(itemId: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/wishlist/${itemId}`);
  }

  // Check if item is in wishlist
  async isInWishlist(itemId: string, itemType: 'product' | 'service'): Promise<ApiResponse<boolean>> {
    this.ensureAuthenticated();
    return apiClient.get<boolean>(`/wishlist/check?itemId=${itemId}&itemType=${itemType}`);
  }

  // Clear entire wishlist
  async clearWishlist(): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>('/wishlist/clear');
  }

  // Get wishlist count
  async getWishlistCount(): Promise<ApiResponse<number>> {
    this.ensureAuthenticated();
    return apiClient.get<number>('/wishlist/count');
  }

  // Get wishlist by item type
  async getWishlistByType(itemType: 'product' | 'service'): Promise<ApiResponse<WishlistItem[]>> {
    this.ensureAuthenticated();
    return apiClient.get<WishlistItem[]>(`/wishlist/type/${itemType}`);
  }

  // Move item to cart (for products)
  async moveToCart(itemId: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.post<void>(`/wishlist/${itemId}/move-to-cart`);
  }

  // Get wishlist statistics
  async getWishlistStats(): Promise<ApiResponse<{
    totalItems: number;
    productCount: number;
    serviceCount: number;
    totalValue: number;
    averageItemValue: number;
  }>> {
    this.ensureAuthenticated();
    return apiClient.get('/wishlist/stats');
  }
}

// Export a singleton instance
export const wishlistService = new WishlistService();
export default wishlistService;


