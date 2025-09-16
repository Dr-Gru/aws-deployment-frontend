import { apiClient, ApiResponse } from '@/lib/api';

export interface Review {
  id: string;
  serviceId: string;
  appointmentId: string;
  clientId: string;
  vendorId: string;
  staffId?: string;
  rating: number;
  reviewText?: string;
  createdAt: string;
  service?: {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    imageUrl?: string;
  };
  appointment?: {
    id: string;
    appointmentDate: string;
    status: string;
  };
  client?: {
    id: string;
    fullName: string;
    email: string;
  };
  vendor?: {
    id: string;
    fullName: string;
    businessName?: string;
    email: string;
  };
}

export interface CreateReviewData {
  serviceId: string;
  appointmentId: string;
  clientId: string;
  vendorId: string;
  staffId?: string;
  rating: number;
  reviewText?: string;
}

export interface UpdateReviewData {
  rating?: number;
  reviewText?: string;
}

export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: Record<number, number>;
  recentReviews: Review[];
}

export interface ServiceRatingSummary {
  service: {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    imageUrl?: string;
  };
  totalReviews: number;
  averageRating: number;
  ratingDistribution: Record<number, number>;
  recentReviews: Review[];
}

export interface VendorRatingSummary {
  vendor: {
    id: string;
    fullName: string;
    businessName?: string;
    email: string;
  };
  totalReviews: number;
  averageRating: number;
  ratingDistribution: Record<number, number>;
  recentReviews: Review[];
}

class ReviewsService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all reviews with filtering and pagination
  async getAllReviews(
    page: number = 1,
    limit: number = 10,
    serviceId?: string,
    vendorId?: string,
    clientId?: string,
    minRating?: number,
    maxRating?: number
  ): Promise<ApiResponse<{
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (serviceId) params.append('serviceId', serviceId);
    if (vendorId) params.append('vendorId', vendorId);
    if (clientId) params.append('clientId', clientId);
    if (minRating !== undefined) params.append('minRating', minRating.toString());
    if (maxRating !== undefined) params.append('maxRating', maxRating.toString());
    
    return apiClient.get(`/reviews?${params.toString()}`);
  }

  // Get review by ID
  async getReviewById(id: string): Promise<ApiResponse<Review>> {
    return apiClient.get<Review>(`/reviews/${id}`);
  }

  // Create new review
  async createReview(reviewData: CreateReviewData): Promise<ApiResponse<Review>> {
    this.ensureAuthenticated();
    return apiClient.post<Review>('/reviews', reviewData);
  }

  // Update review
  async updateReview(id: string, updates: UpdateReviewData): Promise<ApiResponse<Review>> {
    this.ensureAuthenticated();
    return apiClient.put<Review>(`/reviews/${id}`, updates);
  }

  // Delete review
  async deleteReview(id: string): Promise<ApiResponse<{ message: string }>> {
    this.ensureAuthenticated();
    return apiClient.delete<{ message: string }>(`/reviews/${id}`);
  }

  // Get reviews by service ID
  async getReviewsByServiceId(
    serviceId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<{
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    return apiClient.get(`/reviews/service/${serviceId}?${params.toString()}`);
  }

  // Get reviews by vendor ID
  async getReviewsByVendorId(
    vendorId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<{
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    return apiClient.get(`/reviews/vendor/${vendorId}?${params.toString()}`);
  }

  // Get reviews by client ID
  async getReviewsByClientId(
    clientId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<{
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    return apiClient.get(`/reviews/client/${clientId}?${params.toString()}`);
  }

  // Get review statistics
  async getReviewStats(
    serviceId?: string,
    vendorId?: string
  ): Promise<ApiResponse<ReviewStats>> {
    const params = new URLSearchParams();
    if (serviceId) params.append('serviceId', serviceId);
    if (vendorId) params.append('vendorId', vendorId);
    
    return apiClient.get<ReviewStats>(`/reviews/stats/overview?${params.toString()}`);
  }

  // Get service rating summary
  async getServiceRatingSummary(serviceId: string): Promise<ApiResponse<ServiceRatingSummary>> {
    return apiClient.get<ServiceRatingSummary>(`/reviews/service/${serviceId}/summary`);
  }

  // Get vendor rating summary
  async getVendorRatingSummary(vendorId: string): Promise<ApiResponse<VendorRatingSummary>> {
    return apiClient.get<VendorRatingSummary>(`/reviews/vendor/${vendorId}/summary`);
  }

  // Search reviews
  async searchReviews(
    query: string,
    serviceId?: string,
    vendorId?: string
  ): Promise<ApiResponse<Review[]>> {
    const params = new URLSearchParams();
    params.append('q', query);
    if (serviceId) params.append('serviceId', serviceId);
    if (vendorId) params.append('vendorId', vendorId);
    
    return apiClient.get<Review[]>(`/reviews/search/query?${params.toString()}`);
  }
}

// Export a singleton instance
export const reviewsService = new ReviewsService();
export default reviewsService;
