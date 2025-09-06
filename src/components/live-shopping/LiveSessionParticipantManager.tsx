import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface LiveSessionParticipant {
  id: string;
  session_id: string;
  user_id: string;
  joined_at: string;
  left_at?: string;
  is_active: boolean;
  role: 'viewer' | 'host' | 'moderator';
}

export const useLiveSessionParticipants = () => {
  const { user } = useAuth();

  const joinSession = async (sessionId: string, role: 'viewer' | 'host' = 'viewer') => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to join a session",
        variant: "destructive",
      });
      return false;
    }

    try {
      // First check if user is already a participant
      const { data: existing } = await supabase
        .from('live_session_participants')
        .select('*')
        .eq('session_id', sessionId)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (existing) {
        // User is already a participant
        return true;
      }

      // Add user as participant
      const { error } = await supabase
        .from('live_session_participants')
        .insert([
          {
            session_id: sessionId,
            user_id: user.id,
            role,
            is_active: true,
            joined_at: new Date().toISOString(),
          },
        ]);

      if (error) {
        console.error('Error joining session:', error);
        toast({
          title: "Error",
          description: "Failed to join live session",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Joined live session successfully",
      });

      return true;
    } catch (error) {
      console.error('Error joining session:', error);
      toast({
        title: "Error",
        description: "Failed to join live session",
        variant: "destructive",
      });
      return false;
    }
  };

  const leaveSession = async (sessionId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('live_session_participants')
        .update({
          is_active: false,
          left_at: new Date().toISOString(),
        })
        .eq('session_id', sessionId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error leaving session:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error leaving session:', error);
      return false;
    }
  };

  const getSessionParticipants = async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('live_session_participants')
        .select(`
          *,
          profiles:user_id (
            full_name,
            business_name
          )
        `)
        .eq('session_id', sessionId)
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching participants:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching participants:', error);
      return [];
    }
  };

  return {
    joinSession,
    leaveSession,
    getSessionParticipants,
  };
};