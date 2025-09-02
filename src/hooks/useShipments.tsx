import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Shipment {
  id: string;
  order_id: string;
  shipment_number: string;
  delivery_partner: 'dhl' | 'glovo' | 'pickup_mtaani' | 'self_delivery';
  tracking_number?: string;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
  delivery_address?: any;
  delivery_notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  order?: {
    id: string;
    total_amount: number;
    currency: string;
    customer_email: string;
    status: string;
  };
  status_updates?: ShipmentStatusUpdate[];
  latest_status?: 'pending' | 'dispatched' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed_delivery' | 'returned';
}

export interface ShipmentStatusUpdate {
  id: string;
  shipment_id: string;
  status: 'pending' | 'dispatched' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed_delivery' | 'returned';
  previous_status?: string;
  notes?: string;
  location?: string;
  updated_by: string;
  updated_at: string;
  metadata?: any;
  updated_by_profile?: {
    full_name: string;
    email: string;
  };
}

export interface CreateShipmentData {
  order_id: string;
  delivery_partner: 'dhl' | 'glovo' | 'pickup_mtaani' | 'self_delivery';
  tracking_number?: string;
  estimated_delivery_date?: string;
  delivery_address?: any;
  delivery_notes?: string;
}

export interface UpdateShipmentStatusData {
  status: 'pending' | 'dispatched' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed_delivery' | 'returned';
  notes?: string;
  location?: string;
}

export const useShipments = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchShipments = useCallback(async (orderId?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('shipments')
        .select(`
          *,
          order:orders(id, total_amount, currency, customer_email, status),
          status_updates:shipment_status_updates(
            *,
            updated_by_profile:profiles(full_name, email)
          )
        `)
        .order('created_at', { ascending: false });

      if (orderId) {
        query = query.eq('order_id', orderId);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Add latest status to each shipment
      const shipmentsWithStatus = (data || []).map(shipment => {
        const latestUpdate = shipment.status_updates?.[0];
        return {
          ...shipment,
          latest_status: latestUpdate?.status || 'pending'
        };
      });

      setShipments(shipmentsWithStatus as Shipment[]);
    } catch (error) {
      console.error('Error fetching shipments:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch shipments',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createShipment = async (shipmentData: CreateShipmentData): Promise<boolean> => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to create shipments',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('shipments')
        .insert({
          ...shipmentData,
          created_by: user.id,
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Shipment created successfully',
      });

      await fetchShipments();
      return true;
    } catch (error) {
      console.error('Error creating shipment:', error);
      toast({
        title: 'Error',
        description: 'Failed to create shipment',
        variant: 'destructive',
      });
      return false;
    }
  };

  const updateShipmentStatus = async (
    shipmentId: string, 
    statusData: UpdateShipmentStatusData
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to update shipment status',
        variant: 'destructive',
      });
      return false;
    }

    try {
      // Get current status
      const { data: currentShipment } = await supabase
        .from('shipment_status_updates')
        .select('status')
        .eq('shipment_id', shipmentId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      // Create status update
      const { error } = await supabase
        .from('shipment_status_updates')
        .insert({
          shipment_id: shipmentId,
          status: statusData.status,
          previous_status: currentShipment?.status || null,
          notes: statusData.notes,
          location: statusData.location,
          updated_by: user.id,
        });

      if (error) throw error;

      // Send notifications via edge function
      try {
        await supabase.functions.invoke('comprehensive-notifications', {
          body: {
            type: 'shipment_status_update',
            shipmentId: shipmentId,
            payload: {
              new_status: statusData.status,
              previous_status: currentShipment?.status || 'pending',
              notes: statusData.notes,
              location: statusData.location,
              tracking_url: `https://urembo.co.ke/track-order/${shipmentId}`,
            },
          },
        });
      } catch (notificationError) {
        console.error('Failed to send status update notifications:', notificationError);
      }

      toast({
        title: 'Success',
        description: 'Shipment status updated successfully',
      });

      await fetchShipments();
      return true;
    } catch (error) {
      console.error('Error updating shipment status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update shipment status',
        variant: 'destructive',
      });
      return false;
    }
  };

  const getShipmentByTrackingNumber = async (trackingNumber: string): Promise<Shipment | null> => {
    try {
      const { data, error } = await supabase
        .from('shipments')
        .select(`
          *,
          order:orders(id, total_amount, currency, customer_email, status),
          status_updates:shipment_status_updates(
            *,
            updated_by_profile:profiles(full_name, email)
          )
        `)
        .eq('tracking_number', trackingNumber)
        .single();

      if (error) throw error;

      return data as Shipment;
    } catch (error) {
      console.error('Error fetching shipment by tracking number:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  return {
    shipments,
    loading,
    fetchShipments,
    createShipment,
    updateShipmentStatus,
    getShipmentByTrackingNumber,
  };
};