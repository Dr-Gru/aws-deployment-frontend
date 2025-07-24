import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface LiveShoppingSession {
  id: string;
  retailer_id: string;
  title: string;
  description?: string;
  scheduled_start: string;
  actual_start?: string;
  actual_end?: string;
  stream_url?: string;
  product_ids?: string[];
  max_viewers?: number;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface CreateLiveSessionData {
  title: string;
  description?: string;
  scheduled_start: string;
  product_ids?: string[];
  max_viewers?: number;
}

export const useLiveShoppingSessions = () => {
  const [sessions, setSessions] = useState<LiveShoppingSession[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchSessions = useCallback(async (retailerId?: string, status?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('live_shopping_sessions')
        .select('*')
        .order('scheduled_start', { ascending: false });

      if (retailerId) {
        query = query.eq('retailer_id', retailerId);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching live sessions:', error);
        toast({
          title: "Error",
          description: "Failed to fetch live sessions",
          variant: "destructive",
        });
        return;
      }

      setSessions((data || []) as LiveShoppingSession[]);
    } catch (error) {
      console.error('Error fetching live sessions:', error);
      toast({
        title: "Error",
        description: "Failed to fetch live sessions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createSession = async (sessionData: CreateLiveSessionData): Promise<LiveShoppingSession | null> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a live session",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('live_shopping_sessions')
        .insert([
          {
            ...sessionData,
            retailer_id: user.id,
            status: 'scheduled',
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating live session:', error);
        toast({
          title: "Error",
          description: "Failed to create live session",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Live session created successfully",
      });

      // Refresh sessions list
      await fetchSessions(user.id);
      return data as LiveShoppingSession;
    } catch (error) {
      console.error('Error creating live session:', error);
      toast({
        title: "Error",
        description: "Failed to create live session",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateSessionStatus = async (sessionId: string, status: string, streamUrl?: string): Promise<boolean> => {
    try {
      const updateData: any = { status };
      
      if (status === 'live') {
        updateData.actual_start = new Date().toISOString();
        if (streamUrl) {
          updateData.stream_url = streamUrl;
        }
      } else if (status === 'ended') {
        updateData.actual_end = new Date().toISOString();
      }

      const { error } = await supabase
        .from('live_shopping_sessions')
        .update(updateData)
        .eq('id', sessionId)
        .eq('retailer_id', user?.id);

      if (error) {
        console.error('Error updating session status:', error);
        toast({
          title: "Error",
          description: "Failed to update session status",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: `Session ${status === 'live' ? 'started' : status} successfully`,
      });

      // Refresh sessions list
      await fetchSessions(user?.id);
      return true;
    } catch (error) {
      console.error('Error updating session status:', error);
      toast({
        title: "Error",
        description: "Failed to update session status",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateSession = async (sessionId: string, updates: Partial<CreateLiveSessionData>): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('live_shopping_sessions')
        .update(updates)
        .eq('id', sessionId)
        .eq('retailer_id', user?.id);

      if (error) {
        console.error('Error updating session:', error);
        toast({
          title: "Error",
          description: "Failed to update session",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Session updated successfully",
      });

      // Refresh sessions list
      await fetchSessions(user?.id);
      return true;
    } catch (error) {
      console.error('Error updating session:', error);
      toast({
        title: "Error",
        description: "Failed to update session",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteSession = async (sessionId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('live_shopping_sessions')
        .delete()
        .eq('id', sessionId)
        .eq('retailer_id', user?.id);

      if (error) {
        console.error('Error deleting session:', error);
        toast({
          title: "Error",
          description: "Failed to delete session",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Session deleted successfully",
      });

      // Refresh sessions list
      await fetchSessions(user?.id);
      return true;
    } catch (error) {
      console.error('Error deleting session:', error);
      toast({
        title: "Error",
        description: "Failed to delete session",
        variant: "destructive",
      });
      return false;
    }
  };

  const getLiveSessions = async (): Promise<LiveShoppingSession[]> => {
    try {
      const { data, error } = await supabase
        .from('live_shopping_sessions')
        .select('*')
        .eq('status', 'live')
        .order('actual_start', { ascending: false });

      if (error) {
        console.error('Error fetching live sessions:', error);
        return [];
      }

      return (data || []) as LiveShoppingSession[];
    } catch (error) {
      console.error('Error fetching live sessions:', error);
      return [];
    }
  };

  return {
    sessions,
    loading,
    fetchSessions,
    createSession,
    updateSessionStatus,
    updateSession,
    deleteSession,
    getLiveSessions,
  };
};