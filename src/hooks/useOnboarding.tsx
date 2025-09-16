import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { onboardingService } from '@/services/onboardingService';
import type {
  OnboardingRequirement,
  OnboardingSubmission,
  OnboardingReview
} from '@/types';
import type {
  CreateRequirementData,
  UpdateRequirementData,
  SubmitRequirementData,
  BulkSubmitData,
  ReviewSubmissionData
} from '@/services/onboardingService';

export const useOnboarding = () => {
  const [requirements, setRequirements] = useState<OnboardingRequirement[]>([]);
  const [submissions, setSubmissions] = useState<OnboardingSubmission[]>([]);
  const [reviews, setReviews] = useState<OnboardingReview[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchRequirements = useCallback(async (role?: 'client' | 'vendor' | 'retailer' | 'admin' | 'manufacturer') => {
    try {
      setLoading(true);
      
      let response;
      if (role) {
        response = await onboardingService.getRequirementsByRole(role);
      } else {
        response = await onboardingService.getAllRequirements();
      }

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch requirements');
      }

      setRequirements(response.data || []);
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
  }, [toast]);

  const fetchSubmissions = useCallback(async (userId?: string) => {
    try {
      setLoading(true);
      
      let response;
      if (userId) {
        response = await onboardingService.getUserSubmissions(userId);
      } else {
        response = await onboardingService.getMySubmissions();
      }

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch submissions');
      }

      setSubmissions(response.data || []);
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
  }, [toast]);

  const createRequirement = async (requirement: CreateRequirementData) => {
    try {
      const response = await onboardingService.createRequirement(requirement);

      if (!response.success) {
        throw new Error(response.error || 'Failed to create requirement');
      }
      
      setRequirements(prev => [...prev, response.data!]);
      toast({
        title: "Success",
        description: "Onboarding requirement created successfully",
      });
      return response.data;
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

  const updateRequirement = async (id: string, updates: UpdateRequirementData) => {
    try {
      const response = await onboardingService.updateRequirement(id, updates);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update requirement');
      }
      
      setRequirements(prev => prev.map(req => req.id === id ? response.data! : req));
      toast({
        title: "Success",
        description: "Onboarding requirement updated successfully",
      });
      return response.data;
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
      const response = await onboardingService.deleteRequirement(id);

      if (!response.success) {
        throw new Error(response.error || 'Failed to delete requirement');
      }
      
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

  const submitOnboarding = async (submissionData: SubmitRequirementData[]) => {
    try {
      setLoading(true);
      
      const bulkSubmitData: BulkSubmitData = {
        submissions: submissionData
      };

      const response = await onboardingService.bulkSubmitRequirements(bulkSubmitData);
      console.log('response&&&&&&&&&&&&&&&',response);

      if (!response.success) {
        throw new Error(response.error || 'Failed to submit onboarding');
      }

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
      const reviewData: ReviewSubmissionData = {
        userId,
        status,
        notes,
        rejectionReason
      };

      const response = await onboardingService.createReview(reviewData);

      if (!response.success) {
        throw new Error(response.error || 'Failed to review onboarding');
      }

      toast({
        title: "Success",
        description: `Onboarding ${status} successfully`,
      });
      
      return response.data;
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

  const uploadFile = useCallback(async (file: File, folder: string = 'onboarding'): Promise<string> => {
    try {
      return await onboardingService.uploadFile(file, folder);
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }, []);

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