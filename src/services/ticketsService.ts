import { apiClient, ApiResponse } from '@/lib/api';

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  categoryId?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | 'cancelled';
  createdBy: string;
  assignedTo?: string;
  clientId?: string;
  orderId?: string;
  appointmentId?: string;
  tags: string[];
  metadata?: any;
  resolvedAt?: string;
  closedAt?: string;
  lastActivityAt?: string;
  escalatedAt?: string;
  dueDate?: string;
  satisfactionRating?: number;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  };
  createdByProfile?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
  assignedToProfile?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
  order?: {
    id: string;
    totalAmount: number;
    currency: string;
    status: string;
    customerEmail?: string;
  };
  appointment?: {
    id: string;
    appointmentDate: string;
    status: string;
    service?: {
      name: string;
      price: number;
    };
  };
  responses?: TicketResponse[];
  conversations?: TicketConversation[];
  auditLogs?: TicketAuditLog[];
  _count?: {
    responses: number;
    conversations: number;
  };
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  userId: string;
  message: string;
  isInternal: boolean;
  attachments?: any;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface TicketConversation {
  id: string;
  ticketId: string;
  message: string;
  attachments?: any;
  isInternal: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  createdByProfile?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface TicketAuditLog {
  id: string;
  ticketId: string;
  actionType: string;
  previousValue?: string;
  newValue?: string;
  performedBy: string;
  performedAt: string;
  metadata?: any;
  performedByProfile?: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface TicketCategory {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketData {
  title: string;
  description: string;
  categoryId?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  clientId?: string;
  orderId?: string;
  appointmentId?: string;
  tags?: string[];
  metadata?: any;
  dueDate?: string;
}

export interface UpdateTicketData {
  title?: string;
  description?: string;
  categoryId?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: 'open' | 'in_progress' | 'resolved' | 'closed' | 'cancelled';
  assignedTo?: string;
  tags?: string[];
  metadata?: any;
  dueDate?: string;
  satisfactionRating?: number;
  feedback?: string;
}

export interface CreateTicketResponseData {
  message: string;
  isInternal?: boolean;
  attachments?: any;
}

export interface TicketStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  highPriorityTickets: number;
  overdueTickets: number;
}

class TicketsService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all tickets with filtering and pagination
  async getAllTickets(
    page: number = 1,
    limit: number = 10,
    status?: string,
    priority?: string,
    categoryId?: string,
    assignedTo?: string,
    createdBy?: string
  ): Promise<ApiResponse<{
    tickets: Ticket[];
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
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);
    if (categoryId) params.append('categoryId', categoryId);
    if (assignedTo) params.append('assignedTo', assignedTo);
    if (createdBy) params.append('createdBy', createdBy);
    
    return apiClient.get(`/tickets?${params.toString()}`);
  }

  // Get ticket by ID
  async getTicketById(id: string): Promise<ApiResponse<Ticket>> {
    this.ensureAuthenticated();
    return apiClient.get<Ticket>(`/tickets/${id}`);
  }

  // Create new ticket
  async createTicket(ticketData: CreateTicketData): Promise<ApiResponse<Ticket>> {
    this.ensureAuthenticated();
    return apiClient.post<Ticket>('/tickets', ticketData);
  }

  // Update ticket
  async updateTicket(id: string, updates: UpdateTicketData): Promise<ApiResponse<Ticket>> {
    this.ensureAuthenticated();
    return apiClient.put<Ticket>(`/tickets/${id}`, updates);
  }

  // Delete ticket
  async deleteTicket(id: string): Promise<ApiResponse<{ message: string }>> {
    this.ensureAuthenticated();
    return apiClient.delete<{ message: string }>(`/tickets/${id}`);
  }

  // Add response to ticket
  async addResponse(ticketId: string, responseData: CreateTicketResponseData): Promise<ApiResponse<TicketResponse>> {
    this.ensureAuthenticated();
    return apiClient.post<TicketResponse>(`/tickets/${ticketId}/responses`, responseData);
  }

  // Get user's tickets
  async getUserTickets(page: number = 1, limit: number = 10): Promise<ApiResponse<{
    tickets: Ticket[];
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
    
    return apiClient.get(`/tickets/my/tickets?${params.toString()}`);
  }

  // Get ticket statistics
  async getTicketStats(): Promise<ApiResponse<TicketStats>> {
    this.ensureAuthenticated();
    return apiClient.get<TicketStats>('/tickets/stats/overview');
  }

  // Get ticket categories
  async getTicketCategories(): Promise<ApiResponse<TicketCategory[]>> {
    return apiClient.get<TicketCategory[]>('/tickets/categories/list');
  }

  // Create ticket category (admin only)
  async createTicketCategory(data: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  }): Promise<ApiResponse<TicketCategory>> {
    this.ensureAuthenticated();
    return apiClient.post<TicketCategory>('/tickets/categories', data);
  }

  // Update ticket category (admin only)
  async updateTicketCategory(id: string, data: {
    name?: string;
    description?: string;
    color?: string;
    icon?: string;
    isActive?: boolean;
  }): Promise<ApiResponse<TicketCategory>> {
    this.ensureAuthenticated();
    return apiClient.put<TicketCategory>(`/tickets/categories/${id}`, data);
  }

  // Delete ticket category (admin only)
  async deleteTicketCategory(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/tickets/categories/${id}`);
  }

  // Search tickets
  async searchTickets(query: string): Promise<ApiResponse<Ticket[]>> {
    this.ensureAuthenticated();
    return apiClient.get<Ticket[]>(`/tickets/search/query?q=${encodeURIComponent(query)}`);
  }
}

// Export a singleton instance
export const ticketsService = new TicketsService();
export default ticketsService;
