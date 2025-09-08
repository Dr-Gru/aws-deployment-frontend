import { useState, useEffect, useCallback } from 'react';
import { dashboardService, VendorService, VendorBooking, VendorTransaction, VendorEarnings } from '@/services/dashboardService';
import { useAuth } from '@/contexts/AuthContext';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { toast } from '@/hooks/use-toast';

export const useVendorDashboard = () => {
  const { user, userProfile } = useAuth();
  const { formatPrice } = useGlobalCurrency();
  const [services, setServices] = useState<VendorService[]>([]);
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [transactions, setTransactions] = useState<VendorTransaction[]>([]);
  const [earnings, setEarnings] = useState<VendorEarnings>({
    totalGross: 0,
    totalCommission: 0,
    netAvailable: 0,
    inEscrow: 0,
  });
  const [loading, setLoading] = useState(true);

  // Fetch vendor services
  const fetchServices = useCallback(async () => {
    if (!user || userProfile?.role !== 'vendor') return;

    try {
      const response = await dashboardService.getVendorServices(user.id);
      
      if (response.success && response.data) {
        setServices(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch services');
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      toast({
        title: "Error",
        description: "Failed to fetch services",
        variant: "destructive",
      });
    }
  }, [user, userProfile]);

  // Fetch vendor bookings with client and service info
  const fetchBookings = useCallback(async () => {
    if (!user || userProfile?.role !== 'vendor') return;

    try {
      const response = await dashboardService.getVendorBookings(user.id);
      
      if (response.success && response.data) {
        setBookings(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch bookings",
        variant: "destructive",
      });
    }
  }, [user, userProfile]);

  // Fetch vendor transactions and calculate earnings
  const fetchTransactions = useCallback(async () => {
    if (!user || userProfile?.role !== 'vendor') return;

    try {
      const response = await dashboardService.getVendorTransactions(user.id);
      
      if (response.success && response.data) {
        setTransactions(response.data);

        // Calculate earnings
        const totalGross = response.data.reduce((sum, t) => sum + Number(t.amount), 0);
        const totalCommission = response.data.reduce((sum, t) => sum + Number(t.commission_amount), 0);
        const netAvailable = response.data.filter(t => t.status === 'released').reduce((sum, t) => sum + Number(t.net_amount), 0);
        const inEscrow = response.data.filter(t => ['pending', 'escrow'].includes(t.status)).reduce((sum, t) => sum + Number(t.net_amount), 0);

        setEarnings({
          totalGross,
          totalCommission,
          netAvailable,
          inEscrow,
        });
      } else {
        throw new Error(response.error || 'Failed to fetch transactions');
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast({
        title: "Error",
        description: "Failed to fetch transactions",
        variant: "destructive",
      });
    }
  }, [user, userProfile]);

  // Update booking status
  const updateBookingStatus = async (bookingId: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    try {
      const response = await dashboardService.updateBookingStatus(bookingId, status);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Booking ${status} successfully`,
        });

        // Refresh bookings
        await fetchBookings();
      } else {
        throw new Error(response.error || 'Failed to update booking');
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      toast({
        title: "Error",
        description: "Failed to update booking",
        variant: "destructive",
      });
    }
  };

  // Initial data fetch
  useEffect(() => {
    const fetchAllData = async () => {
      if (!user || userProfile?.role !== 'vendor') return;
      
      setLoading(true);
      await Promise.all([
        fetchServices(),
        fetchBookings(),
        fetchTransactions(),
      ]);
      setLoading(false);
    };

    fetchAllData();
  }, [user, userProfile, fetchServices, fetchBookings, fetchTransactions]);

  // Note: Real-time subscriptions would need to be implemented via WebSocket or Server-Sent Events
  // For now, we'll rely on manual refresh or periodic polling
  // This could be enhanced with a WebSocket connection to the API

  return {
    services,
    bookings,
    transactions,
    earnings,
    loading,
    updateBookingStatus,
    refreshData: useCallback(async () => {
      await Promise.all([fetchServices(), fetchBookings(), fetchTransactions()]);
    }, [fetchServices, fetchBookings, fetchTransactions]),
  };
};