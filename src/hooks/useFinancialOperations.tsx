import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface PaymentAccount {
  id: string;
  user_id: string;
  account_type: 'bank' | 'mobile_money' | 'card';
  account_data: any;
  is_default: boolean;
  is_verified: boolean;
  provider: string;
  provider_account_id: string;
  created_at: string;
  updated_at: string;
}

export interface EscrowTransaction {
  id: string;
  order_id?: string;
  appointment_id?: string;
  client_id: string;
  provider_id: string;
  provider_type: 'vendor' | 'retailer' | 'manufacturer';
  amount: number;
  currency: string;
  commission_rate: number;
  commission_amount: number;
  status: 'held' | 'released' | 'refunded' | 'disputed';
  paystack_transaction_id?: string;
  release_conditions: any;
  created_at: string;
  released_at?: string;
}

export interface Dispute {
  id: string;
  escrow_transaction_id: string;
  initiated_by: string;
  dispute_type: 'refund_request' | 'service_dispute' | 'product_dispute';
  reason: string;
  evidence: any;
  status: 'initiated' | 'under_review' | 'resolved_refund' | 'resolved_release' | 'escalated';
  admin_notes?: string;
  resolution_amount?: number;
  resolved_by?: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface LedgerEntry {
  id: string;
  user_id: string;
  transaction_type: 'payment_in' | 'commission_deduction' | 'payout' | 'refund' | 'adjustment' | 'escrow_hold' | 'escrow_release';
  amount: number;
  currency: string;
  reference_id?: string;
  reference_type?: 'order' | 'appointment' | 'manual';
  provider_transaction_id?: string;
  metadata?: any;
  created_at: string;
}

export interface PayoutRequest {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_account_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  paystack_transfer_id?: string;
  failure_reason?: string;
  retry_count: number;
  scheduled_for: string;
  processed_at?: string;
  created_at: string;
  updated_at: string;
}

export const useFinancialOperations = () => {
  const { user, userProfile } = useAuth();
  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>([]);
  const [escrowTransactions, setEscrowTransactions] = useState<EscrowTransaction[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch Payment Accounts
  const fetchPaymentAccounts = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('payment_accounts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPaymentAccounts((data || []) as PaymentAccount[]);
    } catch (error) {
      console.error('Error fetching payment accounts:', error);
      toast.error('Failed to fetch payment accounts');
    }
  }, [user]);

  // Fetch Escrow Transactions
  const fetchEscrowTransactions = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('escrow_transactions')
        .select('*')
        .or(`client_id.eq.${user.id},provider_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEscrowTransactions((data || []) as EscrowTransaction[]);
    } catch (error) {
      console.error('Error fetching escrow transactions:', error);
      toast.error('Failed to fetch escrow transactions');
    }
  }, [user]);

  // Fetch Disputes
  const fetchDisputes = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('disputes')
        .select(`
          *,
          escrow_transaction:escrow_transactions(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDisputes((data || []) as Dispute[]);
    } catch (error) {
      console.error('Error fetching disputes:', error);
      toast.error('Failed to fetch disputes');
    }
  }, [user]);

  // Fetch Ledger Entries
  const fetchLedgerEntries = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('financial_ledger')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setLedgerEntries((data || []) as LedgerEntry[]);
    } catch (error) {
      console.error('Error fetching ledger entries:', error);
      toast.error('Failed to fetch ledger entries');
    }
  }, [user]);

  // Fetch Payout Requests
  const fetchPayoutRequests = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('payout_queue')
        .select(`
          *,
          payment_account:payment_accounts(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayoutRequests((data || []) as PayoutRequest[]);
    } catch (error) {
      console.error('Error fetching payout requests:', error);
      toast.error('Failed to fetch payout requests');
    }
  }, [user]);

  // Add Payment Account
  const addPaymentAccount = async (accountData: Omit<PaymentAccount, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('payment_accounts')
        .insert([{
          ...accountData,
          user_id: user.id
        }])
        .select()
        .single();

      if (error) throw error;
      
      setPaymentAccounts(prev => [data as PaymentAccount, ...prev]);
      toast.success('Payment account added successfully');
      return data;
    } catch (error) {
      console.error('Error adding payment account:', error);
      toast.error('Failed to add payment account');
      throw error;
    }
  };

  // Set Default Payment Account
  const setDefaultPaymentAccount = async (accountId: string) => {
    if (!user) return;

    try {
      // First, remove default from all accounts
      await supabase
        .from('payment_accounts')
        .update({ is_default: false })
        .eq('user_id', user.id);

      // Then set the new default
      const { error } = await supabase
        .from('payment_accounts')
        .update({ is_default: true })
        .eq('id', accountId);

      if (error) throw error;
      
      setPaymentAccounts(prev => 
        prev.map(account => ({
          ...account,
          is_default: account.id === accountId
        }))
      );
      
      toast.success('Default payment account updated');
    } catch (error) {
      console.error('Error setting default payment account:', error);
      toast.error('Failed to update default payment account');
      throw error;
    }
  };

  // Create Dispute
  const createDispute = async (disputeData: {
    escrow_transaction_id: string;
    dispute_type: 'refund_request' | 'service_dispute' | 'product_dispute';
    reason: string;
    evidence?: any;
  }) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('disputes')
        .insert([{
          ...disputeData,
          initiated_by: user.id
        }])
        .select()
        .single();

      if (error) throw error;
      
      setDisputes(prev => [data as Dispute, ...prev]);
      toast.success('Dispute created successfully');
      return data;
    } catch (error) {
      console.error('Error creating dispute:', error);
      toast.error('Failed to create dispute');
      throw error;
    }
  };

  // Confirm Service/Order Completion (Client side)
  const confirmCompletion = async (type: 'order' | 'appointment', id: string) => {
    try {
      const table = type === 'order' ? 'orders' : 'appointments';
      const { error } = await supabase
        .from(table)
        .update({ 
          completion_confirmed_at: new Date().toISOString(),
          status_enhanced: type === 'order' ? 'completed' : 'client_confirmed'
        })
        .eq('id', id);

      if (error) throw error;
      
      toast.success(`${type === 'order' ? 'Order' : 'Service'} completion confirmed`);
      
      // Refresh data
      fetchEscrowTransactions();
      fetchLedgerEntries();
    } catch (error) {
      console.error('Error confirming completion:', error);
      toast.error('Failed to confirm completion');
      throw error;
    }
  };

  // Request Payout
  const requestPayout = async (amount: number, paymentAccountId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('payout_queue')
        .insert([{
          user_id: user.id,
          amount,
          payment_account_id: paymentAccountId,
          currency: 'USD' // Default currency
        }])
        .select()
        .single();

      if (error) throw error;
      
      setPayoutRequests(prev => [data as PayoutRequest, ...prev]);
      toast.success('Payout request submitted');
      return data;
    } catch (error) {
      console.error('Error requesting payout:', error);
      toast.error('Failed to request payout');
      throw error;
    }
  };

  // Calculate Available Balance
  const calculateAvailableBalance = useCallback(() => {
    const totalIncoming = ledgerEntries
      .filter(entry => ['payment_in', 'escrow_release'].includes(entry.transaction_type))
      .reduce((sum, entry) => sum + Number(entry.amount), 0);

    const totalOutgoing = ledgerEntries
      .filter(entry => ['commission_deduction', 'payout', 'refund', 'escrow_hold'].includes(entry.transaction_type))
      .reduce((sum, entry) => sum + Number(entry.amount), 0);

    return totalIncoming - totalOutgoing;
  }, [ledgerEntries]);

  // Calculate Pending Escrow
  const calculatePendingEscrow = useCallback(() => {
    return escrowTransactions
      .filter(tx => tx.status === 'held')
      .reduce((sum, tx) => sum + Number(tx.amount), 0);
  }, [escrowTransactions]);

  // Calculate Total Commissions
  const calculateTotalCommissions = useCallback(() => {
    return ledgerEntries
      .filter(entry => entry.transaction_type === 'commission_deduction')
      .reduce((sum, entry) => sum + Number(entry.amount), 0);
  }, [ledgerEntries]);

  // Load all data
  const loadAllData = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      await Promise.all([
        fetchPaymentAccounts(),
        fetchEscrowTransactions(),
        fetchDisputes(),
        fetchLedgerEntries(),
        fetchPayoutRequests()
      ]);
    } catch (error) {
      console.error('Error loading financial data:', error);
    } finally {
      setLoading(false);
    }
  }, [user, fetchPaymentAccounts, fetchEscrowTransactions, fetchDisputes, fetchLedgerEntries, fetchPayoutRequests]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  return {
    // State
    paymentAccounts,
    escrowTransactions,
    disputes,
    ledgerEntries,
    payoutRequests,
    loading,
    
    // Actions
    addPaymentAccount,
    setDefaultPaymentAccount,
    createDispute,
    confirmCompletion,
    requestPayout,
    
    // Calculations
    availableBalance: calculateAvailableBalance(),
    pendingEscrow: calculatePendingEscrow(),
    totalCommissions: calculateTotalCommissions(),
    
    // Refresh functions
    fetchPaymentAccounts,
    fetchEscrowTransactions,
    fetchDisputes,
    fetchLedgerEntries,
    fetchPayoutRequests,
    loadAllData
  };
};