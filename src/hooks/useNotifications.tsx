import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Json } from '@/integrations/supabase/types';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  action_url?: string;
  metadata?: Json;
  created_at: string;
  updated_at: string;
}

export interface CreateNotificationData {
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  action_url?: string;
  metadata?: Json;
}

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const fetchingRef = useRef(false);

  const fetchNotifications = useCallback(async (limit: number = 50) => {
    if (!user || fetchingRef.current) return;
    
    fetchingRef.current = true;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      const typedData = (data || []).map(item => ({
        ...item,
        type: item.type as 'info' | 'success' | 'warning' | 'error'
      }));
      setNotifications(typedData);
      const unread = typedData.filter(n => !n.read).length;
      setUnreadCount(unread);
      
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast({
        title: "Error",
        description: "Failed to fetch notifications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [user]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw error;

      // Update local state
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      // Update local state
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
      
      setUnreadCount(0);
      
      toast({
        title: "Success",
        description: "All notifications marked as read",
      });
      
      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      // Update local state
      setNotifications(prev => {
        const deletedNotification = prev.find(n => n.id === notificationId);
        if (deletedNotification && !deletedNotification.read) {
          setUnreadCount(count => Math.max(0, count - 1));
        }
        return prev.filter(n => n.id !== notificationId);
      });
      
      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }, []);

const createNotification = useCallback(async (data: CreateNotificationData) => {
  try {
    const { data: inserted, error } = await supabase
      .from("notifications")
      .insert({
        ...data,
        read: false,
      })
      .select()
      .single();

    if (error) throw error;

    const newNotification: Notification = {
      ...inserted,
      type: inserted.type as 'info' | 'success' | 'warning' | 'error',
    };

    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);

    return true;
  } catch (error) {
    console.error("Error creating notification:", error);
    return false;
  }
}, []);


  const subscribeToNotifications = useCallback(() => {
    if (!user) return () => {};

    console.log('Setting up real-time notifications for user:', user.id);
    
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('New notification received:', payload.new);
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
          
          // Show toast notification
          toast({
            title: newNotification.title,
            description: newNotification.message,
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const updatedNotification = payload.new as Notification;
          setNotifications(prev => 
            prev.map(n => n.id === updatedNotification.id ? updatedNotification : n)
          );
        }
      )
      .subscribe();

    return () => {
      console.log('Unsubscribing from notifications');
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Helper function to create common notification types
  const createAppointmentNotification = useCallback(async (
    userId: string,
    appointmentId: string,
    type: 'booked' | 'confirmed' | 'cancelled' | 'reminder'
  ) => {
    const notifications = {
      booked: {
        title: 'New Appointment Booked',
        message: 'You have a new appointment booking',
        type: 'info' as const,
      },
      confirmed: {
        title: 'Appointment Confirmed',
        message: 'Your appointment has been confirmed',
        type: 'success' as const,
      },
      cancelled: {
        title: 'Appointment Cancelled',
        message: 'An appointment has been cancelled',
        type: 'warning' as const,
      },
      reminder: {
        title: 'Appointment Reminder',
        message: 'You have an upcoming appointment',
        type: 'info' as const,
      },
    };

    const notificationData = notifications[type];
    
    return await createNotification({
      user_id: userId,
      ...notificationData,
      action_url: `/appointments/${appointmentId}`,
    });
  }, [createNotification]);

  const createOrderNotification = useCallback(async (
    userId: string,
    orderId: string,
    type: 'created' | 'confirmed' | 'shipped' | 'delivered'
  ) => {
    const notifications = {
      created: {
        title: 'Order Created',
        message: 'Your order has been created successfully',
        type: 'success' as const,
      },
      confirmed: {
        title: 'Order Confirmed',
        message: 'Your order has been confirmed',
        type: 'success' as const,
      },
      shipped: {
        title: 'Order Shipped',
        message: 'Your order has been shipped',
        type: 'info' as const,
      },
      delivered: {
        title: 'Order Delivered',
        message: 'Your order has been delivered',
        type: 'success' as const,
      },
    };

    const notificationData = notifications[type];
    
    return await createNotification({
      user_id: userId,
      ...notificationData,
      action_url: `/orders/${orderId}`,
    });
  }, [createNotification]);

  // Set up real-time subscription
  useEffect(() => {
    if (!user) return;
    
    const unsubscribe = subscribeToNotifications();
    fetchNotifications();
    
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return {
    notifications,
    loading,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
    subscribeToNotifications,
    createAppointmentNotification,
    createOrderNotification,
  };
};