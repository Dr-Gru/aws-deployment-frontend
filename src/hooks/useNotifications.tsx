import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  action_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateNotificationData {
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  action_url?: string;
}

// Mock notifications for demonstration
const mockNotifications: Notification[] = [
  {
    id: '1',
    user_id: 'user1',
    title: 'New Order Received',
    message: 'You have received a new order for your product',
    type: 'success',
    read: false,
    action_url: '/orders/123',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    user_id: 'user1',
    title: 'Appointment Reminder',
    message: 'You have an appointment scheduled for tomorrow at 2 PM',
    type: 'info',
    read: false,
    action_url: '/appointments/456',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3',
    user_id: 'user1',
    title: 'Payment Received',
    message: 'Payment of $125.00 has been processed successfully',
    type: 'success',
    read: true,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(
    mockNotifications.filter(n => !n.read).length
  );

  const fetchNotifications = useCallback(async (limit: number = 50) => {
    setLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real implementation, this would fetch from the database
      setNotifications(mockNotifications);
      
      const unread = mockNotifications.filter(n => !n.read).length;
      setUnreadCount(unread);
      
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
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
      const deletedNotification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      if (deletedNotification && !deletedNotification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }, [notifications]);

  const createNotification = useCallback(async (data: CreateNotificationData) => {
    try {
      const newNotification: Notification = {
        id: Date.now().toString(),
        ...data,
        read: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      setNotifications(prev => [newNotification, ...prev]);
      setUnreadCount(prev => prev + 1);
      
      return true;
    } catch (error) {
      console.error('Error creating notification:', error);
      return false;
    }
  }, []);

  const subscribeToNotifications = useCallback(() => {
    // In a real implementation, this would set up WebSocket or Server-Sent Events
    // For now, we'll just return a cleanup function
    return () => {
      console.log('Unsubscribed from notifications');
    };
  }, []);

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