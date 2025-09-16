import { useState, useEffect } from 'react';
import { userService } from '@/services';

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
      
      // Fetch both unverified users and all users for complete statistics
      const [unverifiedResponse, allUsersResponse] = await Promise.all([
        userService.getUnverifiedUsers(),
        userService.getAllUsers()
      ]);
      
      if (!unverifiedResponse.success || !unverifiedResponse.data) {
        throw new Error(unverifiedResponse.error || 'Failed to fetch unverified users');
      }
      
      if (!allUsersResponse.success || !allUsersResponse.data) {
        throw new Error(allUsersResponse.error || 'Failed to fetch all users');
      }

      // Filter to only include business roles (vendor, retailer, manufacturer)
      const unverifiedBusinesses = unverifiedResponse.data.filter(user => 
        ['vendor', 'retailer', 'manufacturer'].includes(user.role)
      );
      
      const allBusinesses = allUsersResponse.data.filter(user => 
        ['vendor', 'retailer', 'manufacturer'].includes(user.role)
      );

      // Calculate metrics based on onboardingStatus
      const totalApplications = allBusinesses.length;
      
      const pendingVerification = unverifiedBusinesses.filter(b => 
        b.onboardingStatus === 'submitted' || 
        b.onboardingStatus === 'pending' ||
        b.onboardingStatus === 'revision_requested' ||
        b.onboardingStatus === 'rejected'
      ).length;
      
      const verifiedBusinesses = allBusinesses.filter(b => 
        b.onboardingStatus === 'approved' && b.isVerified
      ).length;
      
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