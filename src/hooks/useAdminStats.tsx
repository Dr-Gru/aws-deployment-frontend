import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AdminStats {
  totalUsers: number;
  activeVendors: number;
  activeRetailers: number;
  verifiedUsers: number;
  totalRevenue: string;
  pendingVerifications: number;
}

export const useAdminStats = () => {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeVendors: 0,
    activeRetailers: 0,
    verifiedUsers: 0,
    totalRevenue: '$0.00',
    pendingVerifications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch user statistics
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('role, is_verified, onboarding_status');

      if (profilesError) throw profilesError;

      // Calculate stats from profiles
      const totalUsers = profiles?.length || 0;
      const activeVendors = profiles?.filter(p => p.role === 'vendor').length || 0;
      const activeRetailers = profiles?.filter(p => p.role === 'retailer').length || 0;
      const verifiedUsers = profiles?.filter(p => p.is_verified).length || 0;
      // Updated logic to match business verification requirements
      const pendingVerifications = profiles?.filter(p => 
        ['vendor', 'retailer', 'manufacturer'].includes(p.role) && 
        (p.onboarding_status === 'submitted' || p.onboarding_status === 'pending')
      ).length || 0;

      // Fetch commission transactions for revenue calculation
      const { data: commissions, error: commissionsError } = await supabase
        .from('commission_transactions')
        .select('commission_amount')
        .eq('payment_status', 'completed');

      if (commissionsError) {
        console.warn('Could not fetch commission data:', commissionsError);
      }

      const totalRevenue = commissions?.reduce((sum, transaction) => 
        sum + Number(transaction.commission_amount), 0
      ) || 0;

      setStats({
        totalUsers,
        activeVendors,
        activeRetailers,
        verifiedUsers,
        totalRevenue: `$${totalRevenue.toFixed(2)}`,
        pendingVerifications,
      });
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return { stats, loading, refetch: fetchStats };
};