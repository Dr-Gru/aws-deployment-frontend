import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface OnboardingRequirement {
  id: string;
  role: 'client' | 'vendor' | 'retailer' | 'admin' | 'manufacturer';
  label: string;
  field_type: 'text' | 'textarea' | 'select' | 'file' | 'email' | 'phone' | 'url' | 'rich_text';
  is_mandatory: boolean;
  description?: string;
  placeholder?: string;
  select_options?: any;
  position: number;
  is_active: boolean;
}

export interface OnboardingSubmission {
  id: string;
  user_id: string;
  requirement_id: string;
  value?: string;
  file_url?: string;
}

export interface OnboardingReview {
  id: string;
  user_id: string;
  admin_id: string;
  status: string;
  notes?: string;
  rejection_reason?: string;
  created_at: string;
}

export const useOnboarding = () => {
  const [requirements, setRequirements] = useState<OnboardingRequirement[]>([]);
  const [submissions, setSubmissions] = useState<OnboardingSubmission[]>([]);
  const [reviews, setReviews] = useState<OnboardingReview[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchRequirements = async (role?: 'client' | 'vendor' | 'retailer' | 'admin' | 'manufacturer') => {
    try {
      setLoading(true);
      let query = supabase
        .from('onboarding_requirements')
        .select('*')
        .eq('is_active', true)
        .order('position');

      if (role) {
        query = query.eq('role', role);
      }

      const { data, error } = await query;
      if (error) throw error;
      setRequirements(data || []);
    } catch (error) {
      console.error('Error fetching requirements:', error);
      toast({
        title: "Error",
        description: "Failed to fetch onboarding requirements",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async (userId?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('onboarding_submissions')
        .select('*');

      if (userId) {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;
      if (error) throw error;
      setSubmissions(data || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast({
        title: "Error",
        description: "Failed to fetch onboarding submissions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createRequirement = async (requirement: Omit<OnboardingRequirement, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('onboarding_requirements')
        .insert([requirement])
        .select()
        .single();

      if (error) throw error;
      
      setRequirements(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Onboarding requirement created successfully",
      });
      return data;
    } catch (error) {
      console.error('Error creating requirement:', error);
      toast({
        title: "Error",
        description: "Failed to create onboarding requirement",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateRequirement = async (id: string, updates: Partial<OnboardingRequirement>) => {
    try {
      const { data, error } = await supabase
        .from('onboarding_requirements')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setRequirements(prev => prev.map(req => req.id === id ? data : req));
      toast({
        title: "Success",
        description: "Onboarding requirement updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error updating requirement:', error);
      toast({
        title: "Error",
        description: "Failed to update onboarding requirement",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteRequirement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('onboarding_requirements')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setRequirements(prev => prev.filter(req => req.id !== id));
      toast({
        title: "Success",
        description: "Onboarding requirement deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting requirement:', error);
      toast({
        title: "Error",
        description: "Failed to delete onboarding requirement",
        variant: "destructive",
      });
      throw error;
    }
  };

  const submitOnboarding = async (submissionData: Omit<OnboardingSubmission, 'id'>[]) => {
    try {
      setLoading(true);
      
      // Upsert submissions
      const { error } = await supabase
        .from('onboarding_submissions')
        .upsert(submissionData, { onConflict: 'user_id,requirement_id' });

      if (error) throw error;
      
      // Update user's onboarding status to submitted
      const { error: statusError } = await supabase
        .from('profiles')
        .update({ onboarding_status: 'submitted' })
        .eq('id', submissionData[0]?.user_id);

      if (statusError) throw statusError;

      toast({
        title: "Success",
        description: "Onboarding submitted successfully",
      });
    } catch (error) {
      console.error('Error submitting onboarding:', error);
      toast({
        title: "Error",
        description: "Failed to submit onboarding",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const reviewOnboarding = async (
    userId: string, 
    status: 'approved' | 'rejected' | 'revision_requested',
    notes?: string,
    rejectionReason?: string
  ) => {
    try {
      const { data, error } = await supabase.rpc('update_user_onboarding_status', {
        target_user_id: userId,
        new_status: status,
        admin_notes: notes,
        rejection_reason: rejectionReason
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: `Onboarding ${status} successfully`,
      });
      
      return data;
    } catch (error) {
      console.error('Error reviewing onboarding:', error);
      toast({
        title: "Error",
        description: "Failed to review onboarding",
        variant: "destructive",
      });
      throw error;
    }
  };

  const uploadFile = async (file: File, folder: string = 'onboarding'): Promise<string> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${folder}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('cms-assets')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('cms-assets')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  };

  return {
    requirements,
    submissions,
    reviews,
    loading,
    fetchRequirements,
    fetchSubmissions,
    createRequirement,
    updateRequirement,
    deleteRequirement,
    submitOnboarding,
    reviewOnboarding,
    uploadFile,
  };
};