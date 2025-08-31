import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useNotificationSystem } from '@/hooks/useNotificationSystem';

export const useAdminApproval = () => {
  const { sendPartnerApproved, sendPartnerRejected } = useNotificationSystem();

  const approvePartner = useCallback(async (
    partnerId: string, 
    notes?: string
  ) => {
    try {
      const { error } = await supabase.rpc('update_user_onboarding_status', {
        target_user_id: partnerId,
        new_status: 'approved',
        admin_notes: notes || null,
        rejection_reason: null
      });

      if (error) throw error;

      // Send approval notification
      await sendPartnerApproved(partnerId, {
        notes: notes,
        dashboardUrl: 'https://urembo.co.ke/dashboard'
      });

      toast({
        title: "Success",
        description: "Partner approved successfully",
      });

      return true;
    } catch (error: any) {
      console.error('Error approving partner:', error);
      toast({
        title: "Error",
        description: "Failed to approve partner",
        variant: "destructive",
      });
      return false;
    }
  }, [sendPartnerApproved]);

  const rejectPartner = useCallback(async (
    partnerId: string, 
    rejectionReason: string,
    notes?: string
  ) => {
    try {
      const { error } = await supabase.rpc('update_user_onboarding_status', {
        target_user_id: partnerId,
        new_status: 'rejected',
        admin_notes: notes || null,
        rejection_reason: rejectionReason
      });

      if (error) throw error;

      // Send rejection notification
      await sendPartnerRejected(partnerId, {
        rejection_reason: rejectionReason,
        notes: notes
      });

      toast({
        title: "Success",
        description: "Partner rejection notification sent",
      });

      return true;
    } catch (error: any) {
      console.error('Error rejecting partner:', error);
      toast({
        title: "Error",
        description: "Failed to reject partner",
        variant: "destructive",
      });
      return false;
    }
  }, [sendPartnerRejected]);

  return {
    approvePartner,
    rejectPartner,
  };
};