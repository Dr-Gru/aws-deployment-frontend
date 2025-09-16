import { apiClient, ApiResponse } from '@/lib/api';

export interface LiveShoppingSession {
  id: string;
  title: string;
  description?: string;
  retailerId: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  streamUrl?: string;
  thumbnailUrl?: string;
  tags: string[];
  metadata?: any;
  category?: string;
  language: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
  retailer?: {
    id: string;
    fullName: string;
    businessName?: string;
    email: string;
  };
  products?: LiveSessionProduct[];
  messages?: LiveSessionMessage[];
  participants?: LiveSessionParticipant[];
  _count?: {
    messages: number;
    participants: number;
  };
}

export interface LiveSessionProduct {
  id: string;
  sessionId: string;
  productId: string;
  isCurrentlyFeatured: boolean;
  createdAt: string;
  product?: {
    id: string;
    name: string;
    price: number;
    currency: string;
    imageUrl?: string;
    stockQuantity: number;
  };
}

export interface LiveSessionMessage {
  id: string;
  sessionId: string;
  userId: string;
  message: string;
  messageType: 'text' | 'emoji' | 'system' | 'product_highlight';
  isModerator: boolean;
  metadata?: any;
  productId?: string;
  replyToMessageId?: string;
  createdAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface LiveSessionParticipant {
  id: string;
  sessionId: string;
  userId: string;
  joinedAt: string;
  lastSeenAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface CreateLiveSessionData {
  title: string;
  description?: string;
  retailerId: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  status?: 'scheduled' | 'live' | 'ended' | 'cancelled';
  streamUrl?: string;
  thumbnailUrl?: string;
  tags?: string[];
  metadata?: any;
  category?: string;
  language?: string;
  timezone?: string;
}

export interface UpdateLiveSessionData {
  title?: string;
  description?: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  status?: 'scheduled' | 'live' | 'ended' | 'cancelled';
  streamUrl?: string;
  thumbnailUrl?: string;
  tags?: string[];
  metadata?: any;
  category?: string;
  language?: string;
  timezone?: string;
}

export interface CreateLiveMessageData {
  sessionId: string;
  message: string;
  messageType?: 'text' | 'emoji' | 'system' | 'product_highlight';
  isModerator?: boolean;
  metadata?: any;
  productId?: string;
  replyToMessageId?: string;
}

export interface LiveShoppingStats {
  totalSessions: number;
  liveSessions: number;
  scheduledSessions: number;
  endedSessions: number;
  totalMessages: number;
  totalParticipants: number;
}

class LiveShoppingService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all live shopping sessions with filtering and pagination
  async getAllSessions(
    page: number = 1,
    limit: number = 10,
    status?: string,
    retailerId?: string,
    category?: string
  ): Promise<ApiResponse<{
    sessions: LiveShoppingSession[];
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
    if (status) params.append('status', status);
    if (retailerId) params.append('retailerId', retailerId);
    if (category) params.append('category', category);
    
    return apiClient.get(`/live-shopping/sessions?${params.toString()}`);
  }

  // Get session by ID
  async getSessionById(id: string): Promise<ApiResponse<LiveShoppingSession>> {
    return apiClient.get<LiveShoppingSession>(`/live-shopping/sessions/${id}`);
  }

  // Create new live shopping session
  async createSession(sessionData: CreateLiveSessionData): Promise<ApiResponse<LiveShoppingSession>> {
    this.ensureAuthenticated();
    return apiClient.post<LiveShoppingSession>('/live-shopping/sessions', sessionData);
  }

  // Update live shopping session
  async updateSession(id: string, updates: UpdateLiveSessionData): Promise<ApiResponse<LiveShoppingSession>> {
    this.ensureAuthenticated();
    return apiClient.put<LiveShoppingSession>(`/live-shopping/sessions/${id}`, updates);
  }

  // Delete live shopping session
  async deleteSession(id: string): Promise<ApiResponse<{ message: string }>> {
    this.ensureAuthenticated();
    return apiClient.delete<{ message: string }>(`/live-shopping/sessions/${id}`);
  }

  // Add product to session
  async addProductToSession(sessionId: string, productId: string): Promise<ApiResponse<LiveSessionProduct>> {
    this.ensureAuthenticated();
    return apiClient.post<LiveSessionProduct>(`/live-shopping/sessions/${sessionId}/products/${productId}`);
  }

  // Remove product from session
  async removeProductFromSession(sessionId: string, productId: string): Promise<ApiResponse<{ message: string }>> {
    this.ensureAuthenticated();
    return apiClient.delete<{ message: string }>(`/live-shopping/sessions/${sessionId}/products/${productId}`);
  }

  // Feature a product in session
  async featureProduct(sessionId: string, productId: string): Promise<ApiResponse<{ message: string }>> {
    this.ensureAuthenticated();
    return apiClient.put<{ message: string }>(`/live-shopping/sessions/${sessionId}/products/${productId}/feature`);
  }

  // Add message to session
  async addMessage(messageData: CreateLiveMessageData): Promise<ApiResponse<LiveSessionMessage>> {
    this.ensureAuthenticated();
    return apiClient.post<LiveSessionMessage>(`/live-shopping/sessions/${messageData.sessionId}/messages`, messageData);
  }

  // Get session messages
  async getSessionMessages(
    sessionId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<ApiResponse<{
    messages: LiveSessionMessage[];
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
    
    return apiClient.get(`/live-shopping/sessions/${sessionId}/messages?${params.toString()}`);
  }

  // Join session as participant
  async joinSession(sessionId: string): Promise<ApiResponse<LiveSessionParticipant | { message: string }>> {
    this.ensureAuthenticated();
    return apiClient.post<LiveSessionParticipant | { message: string }>(`/live-shopping/sessions/${sessionId}/join`);
  }

  // Leave session
  async leaveSession(sessionId: string): Promise<ApiResponse<{ message: string }>> {
    this.ensureAuthenticated();
    return apiClient.post<{ message: string }>(`/live-shopping/sessions/${sessionId}/leave`);
  }

  // Get session participants
  async getSessionParticipants(sessionId: string): Promise<ApiResponse<LiveSessionParticipant[]>> {
    return apiClient.get<LiveSessionParticipant[]>(`/live-shopping/sessions/${sessionId}/participants`);
  }

  // Get user's sessions
  async getUserSessions(page: number = 1, limit: number = 10): Promise<ApiResponse<{
    sessions: LiveShoppingSession[];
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
    
    return apiClient.get(`/live-shopping/sessions/my/sessions?${params.toString()}`);
  }

  // Get live shopping statistics
  async getLiveShoppingStats(): Promise<ApiResponse<LiveShoppingStats>> {
    this.ensureAuthenticated();
    return apiClient.get<LiveShoppingStats>('/live-shopping/stats/overview');
  }

  // Search sessions
  async searchSessions(query: string): Promise<ApiResponse<LiveShoppingSession[]>> {
    this.ensureAuthenticated();
    return apiClient.get<LiveShoppingSession[]>(`/live-shopping/sessions/search/query?q=${encodeURIComponent(query)}`);
  }
}

// Export a singleton instance
export const liveShoppingService = new LiveShoppingService();
export default liveShoppingService;
