import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type NotificationType = 
  | 'welcome_user' 
  | 'welcome_partner' 
  | 'partner_approved' 
  | 'partner_rejected'
  | 'order_booked' 
  | 'payment_success' 
  | 'order_status_update' 
  | 'service_status_update'
  | 'admin_new_partner'
  | 'admin_new_order';

interface NotificationPayload {
  type: NotificationType;
  recipientId?: string;
  orderId?: string;
  appointmentId?: string;
  payload: Record<string, any>;
  adminEmails?: string[];
}

export const useNotificationSystem = () => {
  const sendNotification = useCallback(async (data: NotificationPayload) => {
    try {
      console.log('🔔 Sending notification:', data.type);
      
      const { data: result, error } = await supabase.functions.invoke('comprehensive-notifications', {
        body: data
      });

      if (error) {
        console.error('❌ Notification error:', error);
        throw error;
      }

      console.log('✅ Notification sent successfully:', result);
      return result;
    } catch (error: any) {
      console.error('Failed to send notification:', error);
      toast({
        title: "Notification Error",
        description: "Failed to send notification email",
        variant: "destructive",
      });
      throw error;
    }
  }, []);

  // Helper functions for common notification scenarios
  const sendWelcomeUser = useCallback(async (userId: string, userData: any) => {
    return sendNotification({
      type: 'welcome_user',
      recipientId: userId,
      payload: {
        loginUrl: 'https://urembo.co.ke/auth',
        ...userData
      }
    });
  }, [sendNotification]);

  const sendWelcomePartner = useCallback(async (partnerId: string, partnerData: any) => {
    return sendNotification({
      type: 'welcome_partner',
      recipientId: partnerId,
      payload: {
        dashboardUrl: 'https://urembo.co.ke/dashboard',
        ...partnerData
      }
    });
  }, [sendNotification]);

  const sendPartnerApproved = useCallback(async (partnerId: string, approvalData: any) => {
    return sendNotification({
      type: 'partner_approved',
      recipientId: partnerId,
      payload: {
        dashboardUrl: 'https://urembo.co.ke/dashboard',
        ...approvalData
      }
    });
  }, [sendNotification]);

  const sendPartnerRejected = useCallback(async (partnerId: string, rejectionData: any) => {
    return sendNotification({
      type: 'partner_rejected',
      recipientId: partnerId,
      payload: rejectionData
    });
  }, [sendNotification]);

  const sendOrderBooked = useCallback(async (orderId: string, orderData: any) => {
    return sendNotification({
      type: 'order_booked',
      orderId,
      payload: {
        dashboardUrl: 'https://urembo.co.ke/dashboard',
        ...orderData
      },
      adminEmails: ['admin@urembo.co.ke'] // Optional admin notification
    });
  }, [sendNotification]);

  const sendServiceBooked = useCallback(async (appointmentId: string, appointmentData: any) => {
    return sendNotification({
      type: 'order_booked', // Same template works for services
      appointmentId,
      payload: {
        dashboardUrl: 'https://urembo.co.ke/dashboard',
        ...appointmentData
      },
      adminEmails: ['admin@urembo.co.ke'] // Optional admin notification
    });
  }, [sendNotification]);

  const sendPaymentSuccess = useCallback(async (orderId?: string, appointmentId?: string, paymentData?: any) => {
    return sendNotification({
      type: 'payment_success',
      orderId,
      appointmentId,
      payload: {
        dashboardUrl: 'https://urembo.co.ke/dashboard',
        ...paymentData
      }
    });
  }, [sendNotification]);

  const sendStatusUpdate = useCallback(async (orderId?: string, appointmentId?: string, statusData?: any) => {
    const type = appointmentId ? 'service_status_update' : 'order_status_update';
    return sendNotification({
      type,
      orderId,
      appointmentId,
      payload: {
        dashboardUrl: 'https://urembo.co.ke/dashboard',
        ...statusData
      }
    });
  }, [sendNotification]);

  const sendAdminNewPartner = useCallback(async (partnerId: string, partnerData: any) => {
    return sendNotification({
      type: 'admin_new_partner',
      recipientId: partnerId,
      payload: {
        adminUrl: 'https://urembo.co.ke/admin/business-verification',
        ...partnerData
      },
      adminEmails: ['admin@urembo.co.ke', 'partnerships@urembo.co.ke']
    });
  }, [sendNotification]);

  const sendAdminNewOrder = useCallback(async (orderId?: string, appointmentId?: string, orderData?: any) => {
    return sendNotification({
      type: 'admin_new_order',
      orderId,
      appointmentId,
      payload: {
        adminUrl: 'https://urembo.co.ke/admin',
        ...orderData
      },
      adminEmails: ['admin@urembo.co.ke']
    });
  }, [sendNotification]);

  return {
    sendNotification,
    sendWelcomeUser,
    sendWelcomePartner,
    sendPartnerApproved,
    sendPartnerRejected,
    sendOrderBooked,
    sendServiceBooked,
    sendPaymentSuccess,
    sendStatusUpdate,
    sendAdminNewPartner,
    sendAdminNewOrder,
  };
};