import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface NotificationPreferences {
  id: string;
  user_id: string;
  email_notifications: boolean;
  whatsapp_notifications: boolean;
  push_notifications: boolean;
  notification_types: {
    orders: boolean;
    payments: boolean;
    disputes: boolean;
    bookings: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface NotificationLog {
  id: string;
  user_id: string;
  order_id?: string;
  channel: string;
  type: string;
  payload?: any;
  sent_at?: string;
  failed_at?: string;
  error_message?: string;
  created_at: string;
}

export const useNotificationPreferences = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>([]);

  const fetchPreferences = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setPreferences({
          ...data,
          notification_types: data.notification_types as any
        });
      } else {
        // Create default preferences if none exist
        await createDefaultPreferences();
      }
    } catch (error) {
      console.error('Error fetching notification preferences:', error);
    }
  };

  const createDefaultPreferences = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('notification_preferences')
        .insert({
          user_id: user.id,
          email_notifications: true,
          whatsapp_notifications: false,
          push_notifications: true,
          notification_types: {
            orders: true,
            payments: true,
            disputes: true,
            bookings: true
          }
        })
        .select()
        .single();

      if (error) throw error;
      setPreferences({
        ...data,
        notification_types: data.notification_types as any
      });
    } catch (error) {
      console.error('Error creating default preferences:', error);
    }
  };

  const updatePreferences = async (updates: Partial<NotificationPreferences>) => {
    if (!user?.id || !preferences) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('notification_preferences')
        .update(updates)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setPreferences({
        ...data,
        notification_types: data.notification_types as any
      });
      toast({
        title: "Preferences Updated",
        description: "Your notification preferences have been saved.",
      });

      return data;
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast({
        title: "Error",
        description: "Failed to update notification preferences",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchNotificationLogs = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('notification_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setNotificationLogs(data || []);
    } catch (error) {
      console.error('Error fetching notification logs:', error);
    }
  };

  const sendNotification = async (
    type: string,
    channel: 'email' | 'whatsapp' | 'push',
    payload: any,
    orderId?: string
  ) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-notification', {
        body: {
          userId: user?.id,
          type,
          channel,
          payload,
          orderId
        }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  };

  const testNotification = async (channel: 'email' | 'whatsapp' | 'push') => {
    try {
      setLoading(true);
      await sendNotification(
        'test',
        channel,
        {
          message: 'This is a test notification to verify your settings.',
          timestamp: new Date().toISOString()
        }
      );

      toast({
        title: "Test Notification Sent",
        description: `A test ${channel} notification has been sent.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to send test ${channel} notification`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Real-time subscription to notification logs
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`notification-logs-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notification_logs',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          setNotificationLogs(prev => [payload.new as NotificationLog, ...prev.slice(0, 49)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      fetchPreferences();
      fetchNotificationLogs();
    }
  }, [user?.id]);

  return {
    preferences,
    notificationLogs,
    loading,
    updatePreferences,
    sendNotification,
    testNotification,
    refreshPreferences: fetchPreferences,
    refreshLogs: fetchNotificationLogs
  };
};