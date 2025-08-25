import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface TicketCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  is_active: boolean;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  category_id: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending_client' | 'resolved' | 'closed';
  created_by: string;
  assigned_to?: string;
  client_id?: string;
  order_id?: string;
  appointment_id?: string;
  tags: string[];
  metadata: any;
  resolved_at?: string;
  closed_at?: string;
  created_at: string;
  updated_at: string;
  category?: TicketCategory;
  created_by_profile?: {
    full_name: string;
    email: string;
  };
  assigned_to_profile?: {
    full_name: string;
    email: string;
  };
}

export interface TicketResponse {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  is_internal: boolean;
  attachments: any[];
  created_at: string;
  updated_at: string;
  user_profile?: {
    full_name: string;
    email: string;
  };
}

export interface CreateTicketData {
  title: string;
  description: string;
  category_id: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  order_id?: string;
  appointment_id?: string;
  tags?: string[];
}

export interface UpdateTicketData {
  title?: string;
  description?: string;
  category_id?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: 'open' | 'in_progress' | 'pending_client' | 'resolved' | 'closed';
  assigned_to?: string;
  tags?: string[];
  resolved_at?: string;
  closed_at?: string;
}

export const useTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [categories, setCategories] = useState<TicketCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const { userProfile } = useAuth();

  // Fetch ticket categories
  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('ticket_categories')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error: any) {
      console.error('Error fetching ticket categories:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch ticket categories',
        variant: 'destructive',
      });
    }
  };

  // Fetch tickets with related data
  const fetchTickets = async (filters?: {
    status?: string;
    priority?: string;
    category_id?: string;
    assigned_to?: string;
  }) => {
    setLoading(true);
    try {
      let query = supabase
        .from('tickets')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply filters
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.priority) {
        query = query.eq('priority', filters.priority);
      }
      if (filters?.category_id) {
        query = query.eq('category_id', filters.category_id);
      }
      if (filters?.assigned_to) {
        query = query.eq('assigned_to', filters.assigned_to);
      }

      const { data: ticketsData, error } = await query;
      if (error) throw error;

      // Fetch related data separately to avoid complex join issues
      const ticketsWithData: Ticket[] = [];
      
      for (const ticket of ticketsData || []) {
        const ticketWithData: Ticket = {
          ...ticket,
          priority: ticket.priority as Ticket['priority'],
          status: ticket.status as Ticket['status'],
          tags: ticket.tags || []
        };

        // Fetch category
        if (ticket.category_id) {
          const { data: categoryData } = await supabase
            .from('ticket_categories')
            .select('id, name, description, color, icon, is_active')
            .eq('id', ticket.category_id)
            .single();
          
          if (categoryData) {
            ticketWithData.category = categoryData;
          }
        }

        // Fetch created by profile
        if (ticket.created_by) {
          const { data: createdByProfile } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', ticket.created_by)
            .single();
          
          if (createdByProfile) {
            ticketWithData.created_by_profile = createdByProfile;
          }
        }

        // Fetch assigned to profile
        if (ticket.assigned_to) {
          const { data: assignedToProfile } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', ticket.assigned_to)
            .single();
          
          if (assignedToProfile) {
            ticketWithData.assigned_to_profile = assignedToProfile;
          }
        }

        ticketsWithData.push(ticketWithData);
      }

      setTickets(ticketsWithData);
    } catch (error: any) {
      console.error('Error fetching tickets:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch tickets',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Create a new ticket
  const createTicket = async (ticketData: CreateTicketData) => {
    try {
      const { data, error } = await supabase
        .from('tickets')
        .insert([{
          ...ticketData,
          created_by: userProfile?.id,
          client_id: userProfile?.role === 'client' ? userProfile?.id : undefined,
        }] as any)
        .select('*')
        .single();

      if (error) throw error;

      // Transform and add related data
      const newTicket: Ticket = {
        ...data,
        priority: data.priority as Ticket['priority'],
        status: data.status as Ticket['status'],
        tags: data.tags || []
      };

      // Add category info
      if (data.category_id) {
        const category = categories.find(c => c.id === data.category_id);
        if (category) newTicket.category = category;
      }

      // Add creator profile info
      if (userProfile) {
        newTicket.created_by_profile = {
          full_name: userProfile.full_name || '',
          email: userProfile.email
        };
      }

      setTickets(prev => [newTicket, ...prev]);
      toast({
        title: 'Success',
        description: 'Ticket created successfully',
      });

      return newTicket;
    } catch (error: any) {
      console.error('Error creating ticket:', error);
      toast({
        title: 'Error',
        description: 'Failed to create ticket',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Update a ticket
  const updateTicket = async (ticketId: string, updates: UpdateTicketData) => {
    try {
      const { data, error } = await supabase
        .from('tickets')
        .update(updates)
        .eq('id', ticketId)
        .select('*')
        .single();

      if (error) throw error;

      // Transform the updated ticket
      const updatedTicket: Ticket = {
        ...data,
        priority: data.priority as Ticket['priority'],
        status: data.status as Ticket['status'],
        tags: data.tags || []
      };

      // Preserve existing related data or fetch new ones if needed
      const existingTicket = tickets.find(t => t.id === ticketId);
      if (existingTicket) {
        updatedTicket.category = existingTicket.category;
        updatedTicket.created_by_profile = existingTicket.created_by_profile;
        updatedTicket.assigned_to_profile = existingTicket.assigned_to_profile;
      }

      setTickets(prev =>
        prev.map(ticket => (ticket.id === ticketId ? updatedTicket : ticket))
      );

      toast({
        title: 'Success',
        description: 'Ticket updated successfully',
      });

      return updatedTicket;
    } catch (error: any) {
      console.error('Error updating ticket:', error);
      toast({
        title: 'Error',
        description: 'Failed to update ticket',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Assign ticket to staff member
  const assignTicket = async (ticketId: string, assignedTo: string) => {
    return updateTicket(ticketId, { assigned_to: assignedTo });
  };

  // Change ticket status
  const changeTicketStatus = async (ticketId: string, status: Ticket['status']) => {
    const updates: UpdateTicketData = { status };
    
    if (status === 'resolved') {
      updates.resolved_at = new Date().toISOString();
    } else if (status === 'closed') {
      updates.closed_at = new Date().toISOString();
    }

    return updateTicket(ticketId, updates);
  };

  // Get ticket statistics
  const getTicketStats = () => {
    const stats = {
      total: tickets.length,
      open: tickets.filter(t => t.status === 'open').length,
      in_progress: tickets.filter(t => t.status === 'in_progress').length,
      pending_client: tickets.filter(t => t.status === 'pending_client').length,
      resolved: tickets.filter(t => t.status === 'resolved').length,
      closed: tickets.filter(t => t.status === 'closed').length,
      high_priority: tickets.filter(t => t.priority === 'high' || t.priority === 'urgent').length,
    };

    return stats;
  };

  useEffect(() => {
    fetchCategories();
    fetchTickets();
  }, []);

  return {
    tickets,
    categories,
    loading,
    fetchTickets,
    fetchCategories,
    createTicket,
    updateTicket,
    assignTicket,
    changeTicketStatus,
    getTicketStats,
  };
};