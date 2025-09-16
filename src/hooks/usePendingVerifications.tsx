import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '@/services/dashboardService';
import { User } from '@/services/userService';

export const usePendingVerifications = () => {
  const [pendingVerifications, setPendingVerifications] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPendingVerifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await dashboardService.getPendingVerifications();
      console.log('pendingVerifications response*****************************', response);
      if (response.success && response.data) {
        setPendingVerifications(response.data);
      } else {
        setError(response.error || 'Failed to fetch pending verifications');
        console.error('Error fetching pending verifications:', response.error);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch pending verifications';
      setError(errorMessage);
      console.error('Error fetching pending verifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingVerifications();
  }, [fetchPendingVerifications]);

  return {
    pendingVerifications,
    loading,
    error,
    refetch: fetchPendingVerifications,
  };
};
