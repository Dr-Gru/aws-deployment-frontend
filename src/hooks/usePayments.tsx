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
      let functionName = 'process-payment';
      
      // Use specific Paystack function for Paystack payments
      if (paymentRequest.paymentProvider === 'paystack') {
        functionName = 'create-paystack-payment';
      }

      const { data, error } = await supabase.functions.invoke(functionName, {
        body: paymentRequest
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
        // For Stripe and Paystack, open payment URL in new tab
        window.open(data.payment_url, '_blank');
        toast({
          title: "Payment Started",
          description: "Complete your payment in the new tab.",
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
    // Logic to detect preferred payment provider based on currency and location
    if (currency === 'KES' || userLocation === 'KE') {
      return 'mpesa';
    } else if (currency === 'NGN' || userLocation === 'NG') {
      return 'paystack';
    } else if (currency === 'GHS' || userLocation === 'GH') {
      return 'paystack';
    } else {
      return 'stripe'; // Default to Stripe for international payments
    }
  };

  return {
    processPayment,
    getAvailablePaymentProviders,
    detectPreferredPaymentProvider,
    loading
  };
};