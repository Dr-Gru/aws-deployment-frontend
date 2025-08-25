import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface FlashSaleRequest {
  id: string;
  admin_id: string;
  partner_id: string;
  product_id?: string;
  service_id?: string;
  proposed_title: string;
  proposed_description?: string;
  proposed_discount_type: string;
  proposed_discount_value: number;
  proposed_start_date: string;
  proposed_end_date: string;
  proposed_stock_limit?: number;
  admin_notes?: string;
  partner_response?: string;
  partner_notes?: string;
  status: string;
  responded_at?: string;
  created_at: string;
  updated_at: string;
  flash_sale_id?: string;
  admin?: {
    full_name: string;
    email: string;
  };
  partner?: {
    business_name: string;
    email: string;
  };
  product?: {
    name: string;
    price: number;
    image_url?: string;
  };
  service?: {
    name: string;
    price: number;
    image_url?: string;
  };
}

export interface CreateFlashSaleRequestData {
  partner_id: string;
  product_id?: string;
  service_id?: string;
  proposed_title: string;
  proposed_description?: string;
  proposed_discount_type: string;
  proposed_discount_value: number;
  proposed_start_date: string;
  proposed_end_date: string;
  proposed_stock_limit?: number;
  admin_notes?: string;
}

export const useFlashSaleRequests = () => {
  const [requests, setRequests] = useState<FlashSaleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchRequests = async (partnerId?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('flash_sale_requests')
        .select(`
          *,
          admin:profiles!flash_sale_requests_admin_id_fkey(full_name, email),
          partner:profiles!flash_sale_requests_partner_id_fkey(business_name, email),
          product:products(name, price, image_url),
          service:services(name, price, image_url)
        `)
        .order('created_at', { ascending: false });

      if (partnerId) {
        query = query.eq('partner_id', partnerId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRequests((data as any) || []);
    } catch (error) {
      console.error('Error fetching flash sale requests:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch flash sale requests',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const createRequest = async (requestData: CreateFlashSaleRequestData) => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to create requests',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('flash_sale_requests')
        .insert({
          ...requestData,
          admin_id: user.id,
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Flash sale request sent to partner',
      });

      fetchRequests();
      return true;
    } catch (error) {
      console.error('Error creating flash sale request:', error);
      toast({
        title: 'Error',
        description: 'Failed to create flash sale request',
        variant: 'destructive',
      });
      return false;
    }
  };

  const respondToRequest = async (
    requestId: string, 
    response: 'approved' | 'declined' | 'modified',
    partnerNotes?: string,
    modifiedData?: Partial<CreateFlashSaleRequestData>
  ) => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to respond to requests',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const updateData: any = {
        status: response,
        partner_response: response,
        partner_notes: partnerNotes,
        responded_at: new Date().toISOString(),
      };

      // If modified, update the proposed values
      if (response === 'modified' && modifiedData) {
        Object.assign(updateData, {
          proposed_title: modifiedData.proposed_title,
          proposed_description: modifiedData.proposed_description,
          proposed_discount_type: modifiedData.proposed_discount_type,
          proposed_discount_value: modifiedData.proposed_discount_value,
          proposed_start_date: modifiedData.proposed_start_date,
          proposed_end_date: modifiedData.proposed_end_date,
          proposed_stock_limit: modifiedData.proposed_stock_limit,
        });
      }

      const { error } = await supabase
        .from('flash_sale_requests')
        .update(updateData)
        .eq('id', requestId);

      if (error) throw error;

      // If approved, create the actual flash sale
      if (response === 'approved') {
        const request = requests.find(r => r.id === requestId);
        if (request) {
          const { error: saleError } = await supabase
            .from('flash_sales')
            .insert({
              partner_id: user.id,
              title: request.proposed_title,
              description: request.proposed_description,
              start_date: request.proposed_start_date,
              end_date: request.proposed_end_date,
              discount_type: request.proposed_discount_type,
              discount_value: request.proposed_discount_value,
              stock_limit: request.proposed_stock_limit,
              stock_remaining: request.proposed_stock_limit,
              max_per_customer: 1,
              is_featured: false,
              is_active: true,
              status: 'active',
              created_by: request.admin_id,
            });

          if (saleError) throw saleError;
        }
      }

      toast({
        title: 'Success',
        description: `Request ${response} successfully`,
      });

      fetchRequests(user.id);
      return true;
    } catch (error) {
      console.error('Error responding to request:', error);
      toast({
        title: 'Error',
        description: 'Failed to respond to request',
        variant: 'destructive',
      });
      return false;
    }
  };

  const getPendingRequests = () => {
    return requests.filter(request => request.status === 'pending');
  };

  const getRequestsByStatus = (status: string) => {
    return requests.filter(request => request.status === status);
  };

  useEffect(() => {
    if (user) {
      fetchRequests(user.id);
    }
  }, [user]);

  return {
    requests,
    loading,
    fetchRequests,
    createRequest,
    respondToRequest,
    getPendingRequests,
    getRequestsByStatus,
  };
};