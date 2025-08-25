import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface EscrowOrder {
  id: string;
  vendor_id: string;
  client_id: string;
  service_id?: string;
  total_amount: number;
  commission_rate: number;
  commission_amount: number;
  escrow_status: 'pending' | 'in_progress' | 'completed_by_vendor' | 'confirmed_by_client' | 'disputed' | 'paid_out';
  completed_at?: string;
  confirmed_at?: string;
  disputed_at?: string;
  auto_release_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Payout {
  id: string;
  order_id: string;
  vendor_id: string;
  amount: number;
  commission: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  paystack_transaction_id?: string;
  released_at?: string;
  created_at: string;
}

export interface Dispute {
  id: string;
  order_id: string;
  client_id: string;
  vendor_id: string;
  reason: string;
  status: 'open' | 'resolved_vendor' | 'resolved_client' | 'cancelled';
  admin_notes?: string;
  evidence: any;
  created_at: string;
  resolved_at?: string;
}

export const useEscrowFlow = () => {
  const [loading, setLoading] = useState(false);

  const markServiceComplete = async (orderId: string, notes?: string) => {
    setLoading(true);
    try {
      console.log('🔄 Marking service as complete for order:', orderId);

      const { data, error } = await supabase.functions.invoke('escrow-mark-complete', {
        body: { orderId, notes }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      console.log('✅ Service marked as complete:', data);
      toast.success('Service marked as complete! Client has been notified.');
      
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark service as complete';
      console.error('❌ Error marking service complete:', error);
      toast.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const confirmService = async (orderId: string, rating?: number, review?: string, token?: string) => {
    setLoading(true);
    try {
      console.log('🔄 Confirming service completion for order:', orderId);

      const { data, error } = await supabase.functions.invoke('escrow-confirm-service', {
        body: { orderId, rating, review, token }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      console.log('✅ Service confirmed:', data);
      toast.success('Service confirmed! Payment has been released to the vendor.');
      
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to confirm service';
      console.error('❌ Error confirming service:', error);
      toast.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const raiseDispute = async (orderId: string, reason: string, evidence?: any) => {
    setLoading(true);
    try {
      console.log('🔄 Raising dispute for order:', orderId);

      const { data, error } = await supabase.functions.invoke('escrow-raise-dispute', {
        body: { orderId, reason, evidence }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      console.log('✅ Dispute raised:', data);
      toast.success('Dispute raised successfully. Support team has been notified.');
      
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to raise dispute';
      console.error('❌ Error raising dispute:', error);
      toast.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchEscrowOrders = async (userRole: 'vendor' | 'client' = 'client') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const column = userRole === 'vendor' ? 'vendor_id' : 'client_id';
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          vendor_commission_settings(commission_rate)
        `)
        .eq(column, user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as EscrowOrder[];
    } catch (error) {
      console.error('Error fetching escrow orders:', error);
      toast.error('Failed to fetch orders');
      return [];
    }
  };

  const fetchPayouts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('payouts')
        .select('*')
        .eq('vendor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Payout[];
    } catch (error) {
      console.error('Error fetching payouts:', error);
      toast.error('Failed to fetch payouts');
      return [];
    }
  };

  const fetchDisputes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('order_disputes')
        .select('*')
        .or(`client_id.eq.${user.id},vendor_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Dispute[];
    } catch (error) {
      console.error('Error fetching disputes:', error);
      toast.error('Failed to fetch disputes');
      return [];
    }
  };

  const fetchVendorCommissionSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('vendor_commission_settings')
        .select('*')
        .eq('vendor_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error fetching commission settings:', error);
      return null;
    }
  };

  const updateCommissionSettings = async (commissionRate: number, autoReleaseHours: number = 48) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('vendor_commission_settings')
        .upsert({
          vendor_id: user.id,
          commission_rate: commissionRate,
          auto_release_hours: autoReleaseHours,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;
      
      toast.success('Commission settings updated successfully');
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update commission settings';
      console.error('❌ Error updating commission settings:', error);
      toast.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Generate secure token for email confirmation links
  const generateConfirmationToken = (orderId: string, clientId: string) => {
    const tokenData = {
      orderId,
      clientId,
      exp: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days
    };
    return btoa(JSON.stringify(tokenData));
  };

  return {
    loading,
    markServiceComplete,
    confirmService,
    raiseDispute,
    fetchEscrowOrders,
    fetchPayouts,
    fetchDisputes,
    fetchVendorCommissionSettings,
    updateCommissionSettings,
    generateConfirmationToken,
  };
};