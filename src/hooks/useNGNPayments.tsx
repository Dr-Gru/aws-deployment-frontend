import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

export interface NGNPaymentRequest {
  orderId: string;
  amount: number; // Amount in NGN
  customerEmail: string;
  customerPhone?: string;
}

export interface NGNPaymentResponse {
  success: boolean;
  payment_url?: string;
  reference?: string;
  access_code?: string;
  message?: string;
  error?: string;
}

export const useNGNPayments = () => {
  const [loading, setLoading] = useState(false);
  const { currency: systemCurrency } = useGlobalCurrency();

  const initializePayment = async (paymentRequest: NGNPaymentRequest): Promise<NGNPaymentResponse> => {
    setLoading(true);
    
    try {
      // 🔍 CURRENCY LOGGING: NGN payment hook start
      console.log('🔒 HOOK START - NGN Payment initialization:', {
        originalRequest: paymentRequest,
        requestedAmount: paymentRequest.amount,
        customerId: paymentRequest.customerEmail,
        timestamp: new Date().toISOString()
      });

      console.log('🔒 Initializing NGN payment:', paymentRequest);

      // Use system currency instead of hardcoded USD
      const paymentRequestWithCurrency = {
        ...paymentRequest,
        currency: systemCurrency, // ✅ Now uses system currency (KES)
        paymentProvider: 'paystack'
      };

      // 🔍 CURRENCY LOGGING: Fixed to use system currency
      console.log('✅ CURRENCY FIXED - Using system currency:', {
        originalRequest: paymentRequest,
        modifiedRequest: paymentRequestWithCurrency,
        systemCurrency: systemCurrency,
        reason: 'Using system currency instead of hardcoded USD',
        timestamp: new Date().toISOString()
      });

      const { data, error } = await supabase.functions.invoke('create-paystack-payment', {
        body: paymentRequestWithCurrency
      });

      // 🔍 CURRENCY LOGGING: Paystack response
      console.log('📊 PAYSTACK RESPONSE - NGN hook:', {
        success: !error,
        data: data,
        error: error?.message,
        usedCurrency: systemCurrency,
        timestamp: new Date().toISOString()
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data?.success) {
        throw new Error(data?.message || data?.details || 'Payment initialization failed');
      }

      toast({
        title: "Payment Initialized",
        description: "Redirecting to Paystack for payment in NGN...",
      });

      return {
        success: true,
        payment_url: data.payment_url,
        reference: data.reference,
        access_code: data.access_code,
        message: "Payment initialized successfully"
      };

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

  const verifyPayment = async (reference: string, orderId?: string): Promise<boolean> => {
    try {
      console.log('🔍 Verifying NGN payment:', { reference, orderId });

      const { data, error } = await supabase.functions.invoke('verify-paystack-payment', {
        body: {
          reference,
          orderId
        }
      });

      if (error) {
        console.error('Payment verification error:', error);
        return false;
      }

      return data?.verified === true;
    } catch (error) {
      console.error('Error verifying payment:', error);
      return false;
    }
  };

  const convertToKobo = (ngnAmount: number): number => {
    return Math.round(ngnAmount * 100);
  };

  const convertFromKobo = (koboAmount: number): number => {
    return koboAmount / 100;
  };

  const formatNGN = (amount: number): string => {
    return `₦${amount.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  return {
    initializePayment,
    verifyPayment,
    convertToKobo,
    convertFromKobo,
    formatNGN,
    loading
  };
};