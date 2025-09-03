import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface CommissionProcessRequest {
  businessUserId: string;
  transactionType: 'service_booking' | 'product_purchase' | 'restock_order';
  transactionId: string;
  transactionAmount: number;
  metadata?: Record<string, any>;
}

export const useCommissionFlow = () => {
  const [processing, setProcessing] = useState(false);

  const processCommission = async (request: CommissionProcessRequest) => {
    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('process-commission', {
        body: request
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: 'Commission Processed',
          description: `Commission of $${data.commissionAmount} processed successfully`,
        });
        
        return {
          success: true,
          commissionTransaction: data.commissionTransaction,
          paymentIntent: data.paymentIntent,
          commissionAmount: data.commissionAmount,
          status: data.status
        };
      } else {
        throw new Error(data.error || 'Commission processing failed');
      }
    } catch (error: any) {
      console.error('Commission processing error:', error);
      toast({
        title: 'Commission Processing Failed',
        description: error.message || 'Failed to process commission',
        variant: 'destructive',
      });
      return { success: false, error: error.message };
    } finally {
      setProcessing(false);
    }
  };

  const triggerCommissionForOrder = async (orderId: string, orderAmount: number, businessUserId: string) => {
    return processCommission({
      businessUserId,
      transactionType: 'product_purchase',
      transactionId: orderId,
      transactionAmount: orderAmount,
      metadata: { orderId, source: 'order_completion' }
    });
  };

  const triggerCommissionForAppointment = async (appointmentId: string, appointmentAmount: number, businessUserId: string) => {
    return processCommission({
      businessUserId,
      transactionType: 'service_booking',
      transactionId: appointmentId,
      transactionAmount: appointmentAmount,
      metadata: { appointmentId, source: 'appointment_completion' }
    });
  };

  return {
    processing,
    processCommission,
    triggerCommissionForOrder,
    triggerCommissionForAppointment,
  };
};