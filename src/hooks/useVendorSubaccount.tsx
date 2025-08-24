
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CreateSubaccountRequest {
  userId: string;
  businessName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  commissionPercentage?: number;
}

export interface SubaccountResponse {
  status: 'success' | 'error';
  message: string;
  data?: {
    subaccount_code: string;
    paystack_account_id: string;
    business_name: string;
    commission_percentage: number;
  };
  details?: any;
}

export const useVendorSubaccount = () => {
  const [loading, setLoading] = useState(false);

  const createSubaccount = async (request: CreateSubaccountRequest): Promise<SubaccountResponse> => {
    setLoading(true);
    
    try {
      console.log('🔄 Creating vendor subaccount...', request);

      const { data, error } = await supabase.functions.invoke('create-vendor-subaccount', {
        body: request
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.status === 'error') {
        throw new Error(data.message || 'Failed to create subaccount');
      }

      console.log('✅ Subaccount created successfully:', data.data);
      
      toast.success('Payment account setup completed successfully!');
      return data;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create subaccount';
      console.error('❌ Subaccount creation error:', error);
      
      toast.error('Failed to setup payment account', {
        description: errorMessage
      });
      
      return {
        status: 'error',
        message: errorMessage,
        details: error
      };
    } finally {
      setLoading(false);
    }
  };

  return {
    createSubaccount,
    loading
  };
};
