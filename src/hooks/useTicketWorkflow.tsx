import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface TicketConversation {
  id: string;
  ticket_id: string;
  message: string;
  attachments?: any[];
  is_internal: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  created_by_profile?: {
    full_name: string;
    email: string;
    role: string;
  };
}

export interface TicketAuditLog {
  id: string;
  ticket_id: string;
  action_type: 'created' | 'assigned' | 'status_changed' | 'replied' | 'resolved' | 'closed' | 'reopened';
  previous_value?: string;
  new_value?: string;
  performed_by: string;
  performed_at: string;
  metadata?: any;
  performed_by_profile?: {
    full_name: string;
    email: string;
  };
}

export const useTicketWorkflow = () => {
  const [conversations, setConversations] = useState<TicketConversation[]>([]);
  const [auditLogs, setAuditLogs] = useState<TicketAuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchConversations = useCallback(async (ticketId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ticket_conversations')
        .select('*')
        .eq('ticket_id', ticketId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Handle type conversion and provide fallback profile data
      const conversationsWithProfiles = (data || []).map((conversation: any) => ({
        ...conversation,
        attachments: Array.isArray(conversation.attachments) ? conversation.attachments : [],
        created_by_profile: { 
          full_name: 'System User', 
          email: 'system@urembo.co.ke', 
          role: 'admin' 
        }
      }));
      
      setConversations(conversationsWithProfiles as TicketConversation[]);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch ticket conversations',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAuditLogs = useCallback(async (ticketId: string) => {
    try {
      const { data, error } = await supabase
        .from('ticket_audit_logs')
        .select('*')
        .eq('ticket_id', ticketId)
        .order('performed_at', { ascending: false });

      if (error) throw error;
      
      // Handle type conversion and provide fallback profile data
      const auditLogsWithProfiles = (data || []).map((log: any) => ({
        ...log,
        action_type: log.action_type as 'created' | 'assigned' | 'status_changed' | 'replied' | 'resolved' | 'closed' | 'reopened',
        performed_by_profile: { 
          full_name: 'System User', 
          email: 'system@urembo.co.ke' 
        }
      }));
      
      setAuditLogs(auditLogsWithProfiles as TicketAuditLog[]);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    }
  }, []);

  const addConversationMessage = async (
    ticketId: string, 
    message: string, 
    attachments?: any[], 
    isInternal?: boolean
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to reply to tickets',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('ticket_conversations')
        .insert({
          ticket_id: ticketId,
          message,
          attachments: attachments || [],
          is_internal: isInternal || false,
          created_by: user.id,
        });

      if (error) throw error;

      // Log the action
      await logTicketAction(ticketId, 'replied', undefined, 'Message added');

      // Send notifications
      try {
        await supabase.functions.invoke('comprehensive-notifications', {
          body: {
            type: 'ticket_reply',
            ticketId: ticketId,
            payload: {
              message: message.substring(0, 100) + (message.length > 100 ? '...' : ''),
              isInternal: isInternal || false,
              replier_name: user.email,
              ticket_url: `https://urembo.co.ke/tickets/${ticketId}`,
            },
          },
        });
      } catch (notificationError) {
        console.error('Failed to send reply notifications:', notificationError);
      }

      toast({
        title: 'Success',
        description: 'Reply sent successfully',
      });

      await fetchConversations(ticketId);
      return true;
    } catch (error) {
      console.error('Error adding conversation message:', error);
      toast({
        title: 'Error',
        description: 'Failed to send reply',
        variant: 'destructive',
      });
      return false;
    }
  };

  const logTicketAction = async (
    ticketId: string,
    actionType: 'created' | 'assigned' | 'status_changed' | 'replied' | 'resolved' | 'closed' | 'reopened',
    previousValue?: string,
    newValue?: string,
    metadata?: any
  ): Promise<void> => {
    if (!user) return;

    try {
      await supabase
        .from('ticket_audit_logs')
        .insert({
          ticket_id: ticketId,
          action_type: actionType,
          previous_value: previousValue,
          new_value: newValue,
          performed_by: user.id,
          metadata: metadata || {},
        });
    } catch (error) {
      console.error('Error logging ticket action:', error);
    }
  };

  const startWorkingOnTicket = async (ticketId: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to start working on tickets',
        variant: 'destructive',
      });
      return false;
    }

    try {
      // Get current ticket info
      const { data: ticket, error: fetchError } = await supabase
        .from('tickets')
        .select('status, assigned_to')
        .eq('id', ticketId)
        .single();

      if (fetchError) throw fetchError;

      const updates: any = {
        status: 'in_progress',
        last_activity_at: new Date().toISOString(),
      };

      // Auto-assign if not assigned
      if (!ticket.assigned_to) {
        updates.assigned_to = user.id;
      }

      const { error } = await supabase
        .from('tickets')
        .update(updates)
        .eq('id', ticketId);

      if (error) throw error;

      // Log the actions
      await logTicketAction(ticketId, 'status_changed', ticket.status, 'in_progress');
      
      if (!ticket.assigned_to) {
        await logTicketAction(ticketId, 'assigned', undefined, user.id);
      }

      // Send notifications
      try {
        await supabase.functions.invoke('comprehensive-notifications', {
          body: {
            type: 'ticket_status_change',
            ticketId: ticketId,
            payload: {
              new_status: 'in_progress',
              previous_status: ticket.status,
              assigned_staff: user.email,
              ticket_url: `https://urembo.co.ke/tickets/${ticketId}`,
            },
          },
        });
      } catch (notificationError) {
        console.error('Failed to send status change notifications:', notificationError);
      }

      toast({
        title: 'Success',
        description: 'Started working on ticket',
      });

      return true;
    } catch (error) {
      console.error('Error starting work on ticket:', error);
      toast({
        title: 'Error',
        description: 'Failed to start working on ticket',
        variant: 'destructive',
      });
      return false;
    }
  };

  const assignTicket = async (ticketId: string, assignedTo: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to assign tickets',
        variant: 'destructive',
      });
      return false;
    }

    try {
      // Get current assignment
      const { data: ticket, error: fetchError } = await supabase
        .from('tickets')
        .select('assigned_to')
        .eq('id', ticketId)
        .single();

      if (fetchError) throw fetchError;

      const { error } = await supabase
        .from('tickets')
        .update({
          assigned_to: assignedTo,
          last_activity_at: new Date().toISOString(),
        })
        .eq('id', ticketId);

      if (error) throw error;

      // Log the action
      await logTicketAction(ticketId, 'assigned', ticket.assigned_to, assignedTo);

      // Send notifications
      try {
        await supabase.functions.invoke('comprehensive-notifications', {
          body: {
            type: 'ticket_assigned',
            ticketId: ticketId,
            payload: {
              assigned_to: assignedTo,
              assigned_by: user.id,
              ticket_url: `https://urembo.co.ke/tickets/${ticketId}`,
            },
          },
        });
      } catch (notificationError) {
        console.error('Failed to send assignment notifications:', notificationError);
      }

      toast({
        title: 'Success',
        description: 'Ticket assigned successfully',
      });

      return true;
    } catch (error) {
      console.error('Error assigning ticket:', error);
      toast({
        title: 'Error',
        description: 'Failed to assign ticket',
        variant: 'destructive',
      });
      return false;
    }
  };

  const changeTicketStatus = async (
    ticketId: string, 
    newStatus: 'open' | 'in_progress' | 'pending_client' | 'resolved' | 'closed'
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to change ticket status',
        variant: 'destructive',
      });
      return false;
    }

    try {
      // Get current status
      const { data: ticket, error: fetchError } = await supabase
        .from('tickets')
        .select('status')
        .eq('id', ticketId)
        .single();

      if (fetchError) throw fetchError;

      const updates: any = {
        status: newStatus,
        last_activity_at: new Date().toISOString(),
      };

      // Set timestamps for specific statuses
      if (newStatus === 'resolved') {
        updates.resolved_at = new Date().toISOString();
      } else if (newStatus === 'closed') {
        updates.closed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('tickets')
        .update(updates)
        .eq('id', ticketId);

      if (error) throw error;

      // Log the action
      await logTicketAction(ticketId, 'status_changed', ticket.status, newStatus);

      // Send notifications
      try {
        await supabase.functions.invoke('comprehensive-notifications', {
          body: {
            type: 'ticket_status_change',
            ticketId: ticketId,
            payload: {
              new_status: newStatus,
              previous_status: ticket.status,
              ticket_url: `https://urembo.co.ke/tickets/${ticketId}`,
            },
          },
        });
      } catch (notificationError) {
        console.error('Failed to send status change notifications:', notificationError);
      }

      toast({
        title: 'Success',
        description: `Ticket ${newStatus.replace('_', ' ')} successfully`,
      });

      return true;
    } catch (error) {
      console.error('Error changing ticket status:', error);
      toast({
        title: 'Error',
        description: 'Failed to change ticket status',
        variant: 'destructive',
      });
      return false;
    }
  };

  return {
    conversations,
    auditLogs,
    loading,
    fetchConversations,
    fetchAuditLogs,
    addConversationMessage,
    logTicketAction,
    startWorkingOnTicket,
    assignTicket,
    changeTicketStatus,
  };
};