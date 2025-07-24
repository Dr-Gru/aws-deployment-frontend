import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Review {
  id: string;
  client_id: string;
  appointment_id: string;
  service_id: string;
  vendor_id: string;
  staff_id?: string;
  rating: number;
  review_text?: string;
  created_at: string;
}

export interface CreateReviewData {
  appointment_id: string;
  service_id: string;
  vendor_id: string;
  staff_id?: string;
  rating: number;
  review_text?: string;
}

export const useReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchReviews = useCallback(async (serviceId?: string, vendorId?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('service_reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (serviceId) {
        query = query.eq('service_id', serviceId);
      }
      
      if (vendorId) {
        query = query.eq('vendor_id', vendorId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching reviews:', error);
        toast({
          title: "Error",
          description: "Failed to fetch reviews",
          variant: "destructive",
        });
        return;
      }

      setReviews(data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast({
        title: "Error",
        description: "Failed to fetch reviews",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createReview = async (reviewData: CreateReviewData): Promise<Review | null> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to submit a review",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('service_reviews')
        .insert([
          {
            ...reviewData,
            client_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating review:', error);
        toast({
          title: "Error",
          description: "Failed to submit review",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Review submitted successfully",
      });

      // Refresh reviews list
      await fetchReviews();
      return data;
    } catch (error) {
      console.error('Error creating review:', error);
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive",
      });
      return null;
    }
  };

  const getAverageRating = async (serviceId: string): Promise<number> => {
    try {
      const { data, error } = await supabase
        .from('service_reviews')
        .select('rating')
        .eq('service_id', serviceId);

      if (error) {
        console.error('Error getting average rating:', error);
        return 0;
      }

      if (!data || data.length === 0) return 0;

      const total = data.reduce((sum, review) => sum + review.rating, 0);
      return Math.round((total / data.length) * 10) / 10;
    } catch (error) {
      console.error('Error getting average rating:', error);
      return 0;
    }
  };

  const getReviewCount = async (serviceId: string): Promise<number> => {
    try {
      const { count, error } = await supabase
        .from('service_reviews')
        .select('*', { count: 'exact', head: true })
        .eq('service_id', serviceId);

      if (error) {
        console.error('Error getting review count:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error getting review count:', error);
      return 0;
    }
  };

  return {
    reviews,
    loading,
    fetchReviews,
    createReview,
    getAverageRating,
    getReviewCount,
  };
};