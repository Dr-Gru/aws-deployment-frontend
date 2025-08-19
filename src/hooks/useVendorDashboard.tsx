import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { toast } from '@/hooks/use-toast';

export interface VendorService {
  id: string;
  vendor_id: string;
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  image_url?: string;
}

export interface VendorBooking {
  id: string;
  client_id: string;
  vendor_id: string;
  service_id: string;
  appointment_date: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  total_amount: number;
  currency: string;
  created_at: string;
  // Joined data
  client_name?: string;
  service_name?: string;
}

export interface VendorTransaction {
  id: string;
  vendor_id: string;
  booking_id?: string;
  order_id?: string;
  amount: number;
  commission_amount: number;
  net_amount: number;
  status: 'pending' | 'escrow' | 'released' | 'refunded';
  transaction_type: 'service' | 'order';
  currency: string;
  created_at: string;
}

export interface VendorEarnings {
  totalGross: number;
  totalCommission: number;
  netAvailable: number;
  inEscrow: number;
}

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
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('vendor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setServices(data || []);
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
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('vendor_id', user.id)
        .order('appointment_date', { ascending: false })
        .limit(20);

      if (error) throw error;

      // Fetch client and service names separately to avoid join issues
      const enrichedBookings = await Promise.all((data || []).map(async (booking) => {
        const [clientResult, serviceResult] = await Promise.all([
          supabase.from('profiles').select('full_name').eq('id', booking.client_id).single(),
          supabase.from('services').select('name').eq('id', booking.service_id).single()
        ]);

        return {
          ...booking,
          client_name: clientResult.data?.full_name || 'Unknown Client',
          service_name: serviceResult.data?.name || 'Unknown Service',
        };
      }));

      setBookings(enrichedBookings as VendorBooking[]);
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
      const { data, error } = await supabase
        .from('vendor_transactions')
        .select('*')
        .eq('vendor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setTransactions((data || []) as VendorTransaction[]);

      // Calculate earnings
      const totalGross = data?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      const totalCommission = data?.reduce((sum, t) => sum + Number(t.commission_amount), 0) || 0;
      const netAvailable = data?.filter(t => t.status === 'released').reduce((sum, t) => sum + Number(t.net_amount), 0) || 0;
      const inEscrow = data?.filter(t => ['pending', 'escrow'].includes(t.status)).reduce((sum, t) => sum + Number(t.net_amount), 0) || 0;

      setEarnings({
        totalGross,
        totalCommission,
        netAvailable,
        inEscrow,
      });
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
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', bookingId)
        .eq('vendor_id', user?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Booking ${status} successfully`,
      });

      // Refresh bookings
      await fetchBookings();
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

  // Real-time subscriptions
  useEffect(() => {
    if (!user || userProfile?.role !== 'vendor') return;

    const servicesChannel = supabase
      .channel('vendor-services')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'services', filter: `vendor_id=eq.${user.id}` },
        () => fetchServices()
      )
      .subscribe();

    const bookingsChannel = supabase
      .channel('vendor-bookings')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'appointments', filter: `vendor_id=eq.${user.id}` },
        () => fetchBookings()
      )
      .subscribe();

    const transactionsChannel = supabase
      .channel('vendor-transactions')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'vendor_transactions', filter: `vendor_id=eq.${user.id}` },
        () => fetchTransactions()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(servicesChannel);
      supabase.removeChannel(bookingsChannel);
      supabase.removeChannel(transactionsChannel);
    };
  }, [user, userProfile, fetchServices, fetchBookings, fetchTransactions]);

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