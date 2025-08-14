import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface RestockRequest {
  id: string;
  retailer_id: string;
  manufacturer_id: string;
  product_id: string;
  requested_quantity: number;
  approved_quantity?: number;
  unit_price?: number;
  total_amount?: number;
  status: 'pending' | 'approved' | 'fulfilled' | 'rejected';
  request_notes?: string;
  admin_notes?: string;
  requested_at: string;
  responded_at?: string;
  fulfilled_at?: string;
  created_at: string;
  updated_at: string;
  product?: {
    name: string;
    price: number;
    image_url?: string;
    stock_quantity: number;
  };
  retailer?: {
    business_name?: string;
    email: string;
  };
  manufacturer?: {
    business_name?: string;
    email: string;
  };
}

export interface CreateRestockRequestData {
  manufacturer_id: string;
  product_id: string;
  requested_quantity: number;
  request_notes?: string;
}

export const useRestockRequests = () => {
  const [requests, setRequests] = useState<RestockRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchRestockRequests = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      let query = supabase
        .from('restock_requests')
        .select(`
          *,
          product:products(name, price, image_url, stock_quantity),
          retailer:profiles!restock_requests_retailer_id_fkey(business_name, email),
          manufacturer:profiles!restock_requests_manufacturer_id_fkey(business_name, email)
        `)
        .order('created_at', { ascending: false });

      // Filter based on user role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role === 'retailer') {
        query = query.eq('retailer_id', user.id);
      } else if (profile?.role === 'manufacturer') {
        query = query.eq('manufacturer_id', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRequests((data as any) || []);
    } catch (error) {
      console.error('Error fetching restock requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch restock requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createRestockRequest = async (requestData: CreateRestockRequestData): Promise<RestockRequest | null> => {
    if (!user) return null;

    try {
      // Get product price for calculation
      const { data: product } = await supabase
        .from('products')
        .select('price')
        .eq('id', requestData.product_id)
        .single();

      const unit_price = product?.price || 0;
      const total_amount = unit_price * requestData.requested_quantity;

      const { data, error } = await supabase
        .from('restock_requests')
        .insert({
          retailer_id: user.id,
          manufacturer_id: requestData.manufacturer_id,
          product_id: requestData.product_id,
          requested_quantity: requestData.requested_quantity,
          unit_price,
          total_amount,
          request_notes: requestData.request_notes,
        })
        .select(`
          *,
          product:products(name, price, image_url, stock_quantity),
          manufacturer:profiles!restock_requests_manufacturer_id_fkey(business_name, email)
        `)
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Restock request created successfully",
      });

      fetchRestockRequests();
      return data as any;
    } catch (error) {
      console.error('Error creating restock request:', error);
      toast({
        title: "Error",
        description: "Failed to create restock request",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateRestockRequestStatus = async (
    requestId: string,
    status: 'approved' | 'rejected' | 'fulfilled',
    approved_quantity?: number,
    admin_notes?: string
  ): Promise<boolean> => {
    try {
      const updateData: any = {
        status,
        responded_at: new Date().toISOString(),
        admin_notes,
      };

      if (status === 'approved' && approved_quantity) {
        updateData.approved_quantity = approved_quantity;
        
        // Recalculate total amount if approved quantity differs
        const request = requests.find(r => r.id === requestId);
        if (request && request.unit_price) {
          updateData.total_amount = request.unit_price * approved_quantity;
        }
      }

      if (status === 'fulfilled') {
        updateData.fulfilled_at = new Date().toISOString();
        
        // Update product stock quantity
        const request = requests.find(r => r.id === requestId);
        if (request && request.approved_quantity) {
          const { error: stockError } = await supabase
            .from('products')
            .update({
              stock_quantity: (request.product?.stock_quantity || 0) + request.approved_quantity
            })
            .eq('id', request.product_id);

          if (stockError) {
            console.error('Error updating stock:', stockError);
            toast({
              title: "Warning",
              description: "Request updated but stock quantity could not be updated",
              variant: "destructive",
            });
          }
        }
      }

      const { error } = await supabase
        .from('restock_requests')
        .update(updateData)
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Restock request ${status} successfully`,
      });

      fetchRestockRequests();
      return true;
    } catch (error) {
      console.error('Error updating restock request:', error);
      toast({
        title: "Error",
        description: `Failed to ${status} restock request`,
        variant: "destructive",
      });
      return false;
    }
  };

  const getRequestsByStatus = (status: string) => {
    return requests.filter(request => request.status === status);
  };

  const getRequestStats = () => {
    return {
      total: requests.length,
      pending: requests.filter(r => r.status === 'pending').length,
      approved: requests.filter(r => r.status === 'approved').length,
      fulfilled: requests.filter(r => r.status === 'fulfilled').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
    };
  };

  useEffect(() => {
    fetchRestockRequests();
  }, [fetchRestockRequests]);

  return {
    requests,
    loading,
    fetchRestockRequests,
    createRestockRequest,
    updateRestockRequestStatus,
    getRequestsByStatus,
    getRequestStats,
  };
};