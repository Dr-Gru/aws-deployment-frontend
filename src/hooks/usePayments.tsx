import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type PaymentProvider = 'stripe' | 'paystack' | 'mpesa';

export interface PaymentRequest {
  orderId: string;
  paymentProvider: PaymentProvider;
  customerEmail: string;
  customerPhone?: string;
  amount?: number;
  currency?: string;
}

export interface PaymentResponse {
  success: boolean;
  payment_provider?: PaymentProvider;
  payment_url?: string;
  session_id?: string;
  reference?: string;
  checkout_request_id?: string;
  merchant_request_id?: string;
  message?: string;
  error?: string;
}

export const usePayments = () => {
  const [loading, setLoading] = useState(false);

  const processPayment = async (paymentRequest: PaymentRequest): Promise<PaymentResponse> => {
    setLoading(true);
    
    try {
      // Only support Paystack and lock currency to NGN
      if (paymentRequest.paymentProvider !== 'paystack') {
        throw new Error(`Payment provider "${paymentRequest.paymentProvider}" is not supported. Only Paystack is available.`);
      }

      // Force NGN currency for all payments
      const ngnPaymentRequest = {
        ...paymentRequest,
        currency: 'NGN' // Always override to NGN
      };

      console.log('🔒 Payment locked to NGN:', ngnPaymentRequest);

      const { data, error } = await supabase.functions.invoke('create-paystack-payment', {
        body: ngnPaymentRequest
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.success) {
        throw new Error(data.error || 'Payment processing failed');
      }

      // Handle different payment provider responses
      if (data.payment_provider === 'mpesa') {
        toast({
          title: "Payment Initiated",
          description: data.message || "Check your phone to complete the payment.",
        });
      } else if (data.payment_url) {
        // For demo/testing purposes, redirect to payment URL
        setTimeout(() => {
          window.location.href = data.payment_url;
        }, 1000);
        toast({
          title: "Payment Started",
          description: "Redirecting to payment page...",
        });
      }

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      toast({
        title: "Payment Error",
        description: errorMessage,
        variant: "destructive",
      });
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const getAvailablePaymentProviders = async (): Promise<any[]> => {
    try {
      const { data, error } = await supabase
        .from('payment_provider_settings')
        .select('*')
        .eq('is_active', true);

      if (error) {
        throw new Error(error.message);
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching payment providers:', error);
      return [];
    }
  };

  const detectPreferredPaymentProvider = (currency: string, userLocation?: string): PaymentProvider => {
    // Only Paystack is supported, currency locked to NGN
    console.log('🔒 Currency locked to NGN, using Paystack');
    return 'paystack';
  };

  return {
    processPayment,
    getAvailablePaymentProviders,
    detectPreferredPaymentProvider,
    loading
  };
};