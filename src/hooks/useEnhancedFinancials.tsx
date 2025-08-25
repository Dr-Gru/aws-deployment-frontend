import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface PayoutRecord {
  id: string;
  order_id?: string;
  appointment_id?: string;
  recipient_id: string;
  amount: number;
  currency: string;
  commission_amount: number;
  net_amount: number;
  status: 'pending' | 'processing' | 'released' | 'on_hold' | 'failed';
  release_at?: string;
  released_at?: string;
  payment_provider?: string;
  provider_transaction_id?: string;
  created_at: string;
  updated_at: string;
}

export interface LedgerEntry {
  id: string;
  user_id: string;
  order_id?: string;
  appointment_id?: string;
  payout_id?: string;
  transaction_type: 'payment_received' | 'commission_deducted' | 'payout_released' | 'refund_issued' | 'dispute_hold';
  amount: number;
  currency: string;
  balance_after?: number;
  description?: string;
  metadata?: any;
  created_at: string;
}

export interface PayoutRequest {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_account_id?: string;
  status: 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';
  requested_at: string;
  processed_at?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface FinancialSummary {
  totalEarnings: number;
  availableBalance: number;
  inEscrow: number;
  totalCommissions: number;
  pendingPayouts: number;
  currency: string;
}

export const useEnhancedFinancials = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary>({
    totalEarnings: 0,
    availableBalance: 0,
    inEscrow: 0,
    totalCommissions: 0,
    pendingPayouts: 0,
    currency: 'USD'
  });

  const fetchPayouts = async () => {
    if (!user?.id) return;
    
    try {
      // Use the existing payouts table structure
      const { data, error } = await supabase
        .from('payouts')
        .select('*')
        .eq('vendor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform data to match our interface
      const transformedPayouts = (data || []).map(payout => ({
        id: payout.id,
        order_id: payout.order_id,
        appointment_id: null,
        recipient_id: payout.vendor_id,
        amount: payout.amount,
        currency: 'USD',
        commission_amount: payout.commission || 0,
        net_amount: payout.amount - (payout.commission || 0),
        status: payout.status as PayoutRecord['status'],
        release_at: null,
        released_at: payout.released_at,
        payment_provider: 'paystack',
        provider_transaction_id: payout.paystack_transaction_id,
        created_at: payout.created_at,
        updated_at: payout.created_at
      }));
      
      setPayouts(transformedPayouts);
    } catch (error) {
      console.error('Error fetching payouts:', error);
      toast({
        title: "Error",
        description: "Failed to fetch payout records",
        variant: "destructive",
      });
    }
  };

  const fetchLedgerEntries = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('financial_ledger')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      // Transform data to ensure proper typing
      const transformedEntries = (data || []).map(entry => ({
        ...entry,
        transaction_type: entry.transaction_type as LedgerEntry['transaction_type']
      }));
      
      setLedgerEntries(transformedEntries);
    } catch (error) {
      console.error('Error fetching ledger entries:', error);
      toast({
        title: "Error",
        description: "Failed to fetch transaction history",
        variant: "destructive",
      });
    }
  };

  const fetchPayoutRequests = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('payout_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform data to ensure proper typing
      const transformedRequests = (data || []).map(request => ({
        ...request,
        status: request.status as PayoutRequest['status']
      }));
      
      setPayoutRequests(transformedRequests);
    } catch (error) {
      console.error('Error fetching payout requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch payout requests",
        variant: "destructive",
      });
    }
  };

  const calculateFinancialSummary = () => {
    if (!ledgerEntries.length) return;

    let totalEarnings = 0;
    let totalCommissions = 0;
    let pendingPayouts = 0;
    let availableBalance = 0;
    let inEscrow = 0;

    // Calculate from ledger entries
    ledgerEntries.forEach(entry => {
      switch (entry.transaction_type) {
        case 'payment_received':
          totalEarnings += entry.amount;
          break;
        case 'commission_deducted':
          totalCommissions += Math.abs(entry.amount);
          break;
        case 'payout_released':
          availableBalance += entry.amount;
          break;
        case 'dispute_hold':
          inEscrow += Math.abs(entry.amount);
          break;
      }
    });

    // Calculate pending payouts
    pendingPayouts = payouts
      .filter(p => p.status === 'pending' || p.status === 'processing')
      .reduce((sum, p) => sum + p.net_amount, 0);

    // Calculate in escrow from orders
    // This would typically come from orders with escrow_status = 'held' or 'completed_by_vendor'

    setFinancialSummary({
      totalEarnings,
      availableBalance,
      inEscrow,
      totalCommissions,
      pendingPayouts,
      currency: 'USD' // Could be dynamic based on user preferences
    });
  };

  const requestPayout = async (amount: number, paymentAccountId?: string) => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payout_requests')
        .insert({
          user_id: user.id,
          amount,
          currency: 'USD',
          payment_account_id: paymentAccountId,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Payout Requested",
        description: `Your payout request for $${amount} has been submitted for review.`,
      });

      await fetchPayoutRequests();
      return data;
    } catch (error) {
      console.error('Error requesting payout:', error);
      toast({
        title: "Error",
        description: "Failed to submit payout request",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const markOrderComplete = async (orderId: string, notes?: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('escrow-mark-complete', {
        body: { orderId, notes }
      });

      if (error) throw error;

      toast({
        title: "Order Marked Complete",
        description: "The client will be notified to confirm the service completion.",
      });

      return data;
    } catch (error) {
      console.error('Error marking order complete:', error);
      toast({
        title: "Error",
        description: "Failed to mark order as complete",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const confirmService = async (orderId: string, rating?: number, review?: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('escrow-confirm-service', {
        body: { orderId, rating, review }
      });

      if (error) throw error;

      toast({
        title: "Service Confirmed",
        description: "Payment has been released to the vendor.",
      });

      await Promise.all([fetchPayouts(), fetchLedgerEntries()]);
      return data;
    } catch (error) {
      console.error('Error confirming service:', error);
      toast({
        title: "Error",
        description: "Failed to confirm service completion",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const raiseDispute = async (orderId: string, reason: string, evidence?: any) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('escrow-raise-dispute', {
        body: { orderId, reason, evidence }
      });

      if (error) throw error;

      toast({
        title: "Dispute Raised",
        description: "Your dispute has been submitted for admin review.",
      });

      return data;
    } catch (error) {
      console.error('Error raising dispute:', error);
      toast({
        title: "Error",
        description: "Failed to raise dispute",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loadAllData = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      await Promise.all([
        fetchPayouts(),
        fetchLedgerEntries(),
        fetchPayoutRequests()
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [user?.id]);

  useEffect(() => {
    calculateFinancialSummary();
  }, [ledgerEntries, payouts]);

  return {
    // Data
    payouts,
    ledgerEntries,
    payoutRequests,
    financialSummary,
    loading,

    // Actions
    requestPayout,
    markOrderComplete,
    confirmService,
    raiseDispute,
    refreshData: loadAllData,
    
    // Individual fetchers
    fetchPayouts,
    fetchLedgerEntries,
    fetchPayoutRequests
  };
};