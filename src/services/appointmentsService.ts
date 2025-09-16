import { apiClient, ApiResponse } from '@/lib/api';

export interface Appointment {
  id: string;
  serviceId: string;
  clientId: string;
  vendorId: string;
  staffId?: string;
  appointmentDate: string;
  startTime?: string;
  endTime?: string;
  durationMinutes: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected' | 'no_show' | 'disputed';
  statusEnhanced?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'client_confirmed' | 'cancelled' | 'no_show' | 'disputed';
  price?: number;
  totalAmount: number;
  currency: string;
  escrowAmount?: number;
  escrowStatus?: string;
  commissionAmount?: number;
  commissionRate?: number;
  completionConfirmedAt?: string;
  autoReleaseAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  service?: {
    id: string;
    name: string;
    description?: string;
    price: number;
    currency: string;
    durationMinutes: number;
    imageUrl?: string;
  };
  client?: {
    id: string;
    email: string;
    fullName: string;
    phone?: string;
  };
  vendor?: {
    id: string;
    email: string;
    fullName: string;
    businessName?: string;
  };
  staff?: {
    id: string;
    name: string;
    bio?: string;
    specialties?: string[];
  };
}

export interface CreateAppointmentData {
  serviceId: string;
  clientId: string;
  vendorId: string;
  staffId?: string;
  appointmentDate: string;
  startTime?: string;
  endTime?: string;
  durationMinutes: number;
  price?: number;
  totalAmount: number;
  currency?: string;
  notes?: string;
}

export interface UpdateAppointmentData {
  appointmentDate?: string;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  status?: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected' | 'no_show' | 'disputed';
  statusEnhanced?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'client_confirmed' | 'cancelled' | 'no_show' | 'disputed';
  price?: number;
  totalAmount?: number;
  currency?: string;
  escrowAmount?: number;
  escrowStatus?: string;
  commissionAmount?: number;
  commissionRate?: number;
  notes?: string;
}

class AppointmentsService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all appointments
  async getAllAppointments(
    status?: string,
    vendorId?: string,
    clientId?: string,
    staffId?: string
  ): Promise<ApiResponse<Appointment[]>> {
    const params = new URLSearchParams();
    
    if (status) {
      params.append('status', status);
    }
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    if (clientId) {
      params.append('clientId', clientId);
    }
    if (staffId) {
      params.append('staffId', staffId);
    }
    
    const endpoint = params.toString() ? `/appointments?${params.toString()}` : '/appointments';
    return apiClient.get<Appointment[]>(endpoint);
  }

  // Get appointment by ID
  async getAppointmentById(id: string): Promise<ApiResponse<Appointment>> {
    return apiClient.get<Appointment>(`/appointments/${id}`);
  }

  // Create new appointment
  async createAppointment(appointmentData: CreateAppointmentData): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.post<Appointment>('/appointments', appointmentData);
  }

  // Update appointment
  async updateAppointment(id: string, updates: UpdateAppointmentData): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.put<Appointment>(`/appointments/${id}`, updates);
  }

  // Delete appointment
  async deleteAppointment(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/appointments/${id}`);
  }

  // Get user's appointments (client or vendor)
  async getUserAppointments(): Promise<ApiResponse<Appointment[]>> {
    this.ensureAuthenticated();
    return apiClient.get<Appointment[]>('/appointments/my/appointments');
  }

  // Get appointments by client ID
  async getAppointmentsByClientId(clientId: string): Promise<ApiResponse<Appointment[]>> {
    return apiClient.get<Appointment[]>(`/appointments/client/${clientId}`);
  }

  // Get appointments by vendor ID
  async getAppointmentsByVendorId(vendorId: string): Promise<ApiResponse<Appointment[]>> {
    return apiClient.get<Appointment[]>(`/appointments/vendor/${vendorId}`);
  }

  // Get appointments by staff ID
  async getAppointmentsByStaffId(staffId: string): Promise<ApiResponse<Appointment[]>> {
    return apiClient.get<Appointment[]>(`/appointments/staff/${staffId}`);
  }

  // Get appointments by service ID
  async getAppointmentsByServiceId(serviceId: string): Promise<ApiResponse<Appointment[]>> {
    return apiClient.get<Appointment[]>(`/appointments/service/${serviceId}`);
  }

  // Get appointments by status
  async getAppointmentsByStatus(status: string): Promise<ApiResponse<Appointment[]>> {
    return apiClient.get<Appointment[]>(`/appointments/status/${status}`);
  }

  // Get appointments by date range
  async getAppointmentsByDateRange(
    startDate: string,
    endDate: string,
    vendorId?: string,
    clientId?: string
  ): Promise<ApiResponse<Appointment[]>> {
    const params = new URLSearchParams();
    params.append('startDate', startDate);
    params.append('endDate', endDate);
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    if (clientId) {
      params.append('clientId', clientId);
    }
    
    return apiClient.get<Appointment[]>(`/appointments/date-range?${params.toString()}`);
  }

  // Confirm appointment
  async confirmAppointment(id: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/confirm`);
  }

  // Complete appointment
  async completeAppointment(id: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/complete`);
  }

  // Cancel appointment
  async cancelAppointment(id: string, reason?: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/cancel`, { reason });
  }

  // Reject appointment
  async rejectAppointment(id: string, reason?: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/reject`, { reason });
  }

  // Mark as no-show
  async markNoShow(id: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/no-show`);
  }

  // Client confirm completion
  async clientConfirmCompletion(id: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/client-confirm`);
  }

  // Dispute appointment
  async disputeAppointment(id: string, reason: string, evidence?: string): Promise<ApiResponse<Appointment>> {
    this.ensureAuthenticated();
    return apiClient.patch<Appointment>(`/appointments/${id}/dispute`, { reason, evidence });
  }

  // Get appointment statistics
  async getAppointmentStats(
    vendorId?: string,
    clientId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<ApiResponse<{
    totalAppointments: number;
    pendingAppointments: number;
    confirmedAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    noShowAppointments: number;
    disputedAppointments: number;
    totalRevenue: number;
    averageAppointmentValue: number;
  }>> {
    const params = new URLSearchParams();
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    if (clientId) {
      params.append('clientId', clientId);
    }
    if (startDate) {
      params.append('startDate', startDate);
    }
    if (endDate) {
      params.append('endDate', endDate);
    }
    
    const endpoint = params.toString() ? `/appointments/stats?${params.toString()}` : '/appointments/stats';
    return apiClient.get(endpoint);
  }

  // Search appointments
  async searchAppointments(query: string): Promise<ApiResponse<Appointment[]>> {
    return apiClient.get<Appointment[]>(`/appointments/search?q=${encodeURIComponent(query)}`);
  }

  // Get upcoming appointments
  async getUpcomingAppointments(
    vendorId?: string,
    clientId?: string,
    days?: number
  ): Promise<ApiResponse<Appointment[]>> {
    const params = new URLSearchParams();
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    if (clientId) {
      params.append('clientId', clientId);
    }
    if (days) {
      params.append('days', days.toString());
    }
    
    const endpoint = params.toString() ? `/appointments/upcoming?${params.toString()}` : '/appointments/upcoming';
    return apiClient.get<Appointment[]>(endpoint);
  }

  // Get past appointments
  async getPastAppointments(
    vendorId?: string,
    clientId?: string,
    days?: number
  ): Promise<ApiResponse<Appointment[]>> {
    const params = new URLSearchParams();
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    if (clientId) {
      params.append('clientId', clientId);
    }
    if (days) {
      params.append('days', days.toString());
    }
    
    const endpoint = params.toString() ? `/appointments/past?${params.toString()}` : '/appointments/past';
    return apiClient.get<Appointment[]>(endpoint);
  }
}

// Export a singleton instance
export const appointmentsService = new AppointmentsService();
export default appointmentsService;
