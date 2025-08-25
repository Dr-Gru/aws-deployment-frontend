import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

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
    role: string;
  };
}

export interface CreateResponseData {
  ticket_id: string;
  message: string;
  is_internal?: boolean;
  attachments?: any[];
}

export const useTicketResponses = (ticketId?: string) => {
  const [responses, setResponses] = useState<TicketResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const { userProfile } = useAuth();

  // Fetch responses for a specific ticket
  const fetchResponses = async (targetTicketId?: string) => {
    const ticketToFetch = targetTicketId || ticketId;
    if (!ticketToFetch) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ticket_responses')
        .select('*')
        .eq('ticket_id', ticketToFetch)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Fetch user profiles for each response
      const responsesWithProfiles: TicketResponse[] = [];
      
      for (const response of data || []) {
        const responseWithProfile: TicketResponse = {
          ...response,
          attachments: (response.attachments as any[]) || []
        };

        // Fetch user profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, email, role')
          .eq('id', response.user_id)
          .single();
        
        if (profileData) {
          responseWithProfile.user_profile = profileData;
        }

        responsesWithProfiles.push(responseWithProfile);
      }

      setResponses(responsesWithProfiles);
    } catch (error: any) {
      console.error('Error fetching ticket responses:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch ticket responses',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Create a new response
  const createResponse = async (responseData: CreateResponseData) => {
    try {
      const { data, error } = await supabase
        .from('ticket_responses')
        .insert([{
          ...responseData,
          user_id: userProfile?.id,
          is_internal: responseData.is_internal || false,
          attachments: responseData.attachments || []
        }] as any)
        .select('*')
        .single();

      if (error) throw error;

      // Add user profile info
      const newResponse: TicketResponse = {
        ...data,
        attachments: (data.attachments as any[]) || [],
        user_profile: userProfile ? {
          full_name: userProfile.full_name || '',
          email: userProfile.email,
          role: userProfile.role
        } : undefined
      };

      setResponses(prev => [...prev, newResponse]);

      // Update ticket's updated_at timestamp
      await supabase
        .from('tickets')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', responseData.ticket_id);

      toast({
        title: 'Success',
        description: 'Response added successfully',
      });

      return newResponse;
    } catch (error: any) {
      console.error('Error creating ticket response:', error);
      toast({
        title: 'Error',
        description: 'Failed to create response',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Get response statistics for a ticket
  const getResponseStats = () => {
    const stats = {
      total: responses.length,
      internal: responses.filter(r => r.is_internal).length,
      public: responses.filter(r => !r.is_internal).length,
      by_staff: responses.filter(r => 
        r.user_profile?.role === 'admin' || 
        ['support', 'business_dev'].some(role => 
          // This would need to be checked against staff_assignments
          false // Simplified for now
        )
      ).length,
      by_client: responses.filter(r => 
        r.user_profile?.role !== 'admin'
      ).length,
    };

    return stats;
  };

  // Mark responses as read (for future implementation)
  const markAsRead = async (responseIds: string[]) => {
    // This would require a separate table to track read status
    // For now, just a placeholder
    console.log('Marking responses as read:', responseIds);
  };

  // Real-time subscription for new responses
  const subscribeToResponses = (targetTicketId: string) => {
    const subscription = supabase
      .channel(`ticket_responses_${targetTicketId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ticket_responses',
          filter: `ticket_id=eq.${targetTicketId}`
        },
        (payload) => {
          console.log('New response received:', payload);
          // Fetch the complete response with profile data
          fetchResponses(targetTicketId);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  };

  useEffect(() => {
    if (ticketId) {
      fetchResponses(ticketId);
    }
  }, [ticketId]);

  return {
    responses,
    loading,
    fetchResponses,
    createResponse,
    getResponseStats,
    markAsRead,
    subscribeToResponses,
  };
};