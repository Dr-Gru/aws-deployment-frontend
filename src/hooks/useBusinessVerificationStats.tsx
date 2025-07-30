import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BusinessVerificationStats {
  pendingVerification: number;
  verifiedBusinesses: number;
  totalApplications: number;
  approvalRate: number;
}

export const useBusinessVerificationStats = () => {
  const [stats, setStats] = useState<BusinessVerificationStats>({
    pendingVerification: 0,
    verifiedBusinesses: 0,
    totalApplications: 0,
    approvalRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Fetch all business profiles (vendor, retailer, manufacturer)
      const { data: businesses, error: businessError } = await supabase
        .from('profiles')
        .select('onboarding_status, role')
        .in('role', ['vendor', 'retailer', 'manufacturer']);

      if (businessError) throw businessError;

      // Calculate metrics based on onboarding_status
      const totalApplications = businesses?.length || 0;
      
      const pendingVerification = businesses?.filter(b => 
        b.onboarding_status === 'submitted' || b.onboarding_status === 'pending'
      ).length || 0;
      
      const verifiedBusinesses = businesses?.filter(b => 
        b.onboarding_status === 'approved'
      ).length || 0;
      
      const approvalRate = totalApplications > 0 
        ? Math.round((verifiedBusinesses / totalApplications) * 100)
        : 0;

      setStats({
        pendingVerification,
        verifiedBusinesses,
        totalApplications,
        approvalRate,
      });
    } catch (error) {
      console.error('Error fetching business verification stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return { stats, loading, refetch: fetchStats };
};