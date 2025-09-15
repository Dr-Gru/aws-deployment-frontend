import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { liveShoppingService, LiveShoppingSession, CreateLiveSessionData, UpdateLiveSessionData } from '@/services/liveShoppingService';

// Re-export types from service for consistency
export type { LiveShoppingSession, CreateLiveSessionData, UpdateLiveSessionData } from '@/services/liveShoppingService';

export const useLiveShoppingSessions = () => {
  const [sessions, setSessions] = useState<LiveShoppingSession[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchSessions = useCallback(async (retailerId?: string, status?: string) => {
    setLoading(true);
    try {
      const response = await liveShoppingService.getAllSessions(1, 100, status, retailerId);
      
      if (response.success) {
        setSessions(response.data.sessions);
      } else {
        throw new Error(response.message || 'Failed to fetch sessions');
      }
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
      const response = await liveShoppingService.createSession({
        ...sessionData,
        retailerId: user.id,
        status: 'scheduled',
      });

      if (response.success) {
        toast({
          title: "Success",
          description: "Live session created successfully",
        });

        // Refresh sessions list
        await fetchSessions(user.id);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create session');
      }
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

      const response = await liveShoppingService.updateSession(sessionId, updateData);

      if (response.success) {
        toast({
          title: "Success",
          description: `Session ${status === 'live' ? 'started' : status} successfully`,
        });

        // Refresh sessions list
        await fetchSessions(user?.id);
        return true;
      } else {
        throw new Error(response.message || 'Failed to update session');
      }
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
      const response = await liveShoppingService.deleteSession(sessionId);

      if (response.success) {
        toast({
          title: "Success",
          description: "Session deleted successfully",
        });

        // Refresh sessions list
        await fetchSessions(user?.id);
        return true;
      } else {
        throw new Error(response.message || 'Failed to delete session');
      }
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
      const response = await liveShoppingService.getAllSessions(1, 100, 'live');
      
      if (response.success) {
        return response.data.sessions;
      } else {
        console.error('Error fetching live sessions:', response.message);
        return [];
      }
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