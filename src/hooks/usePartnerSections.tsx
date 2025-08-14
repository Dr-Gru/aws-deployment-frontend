import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface PartnerSection {
  id: string;
  title: string;
  subtitle: string | null;
  background_image: string | null;
  cta1_text: string | null;
  cta1_link: string | null;
  cta2_text: string | null;
  cta2_link: string | null;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const usePartnerSections = () => {
  const [partnerSections, setPartnerSections] = useState<PartnerSection[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPartnerSections = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cms_partner_sections')
        .select('*')
        .eq('is_active', true)
        .order('position', { ascending: true });

      if (error) {
        console.error('Error fetching partner sections:', error);
        toast({
          title: "Error",
          description: "Failed to fetch partner sections",
          variant: "destructive",
        });
        return;
      }

      setPartnerSections(data || []);
    } catch (error) {
      console.error('Error fetching partner sections:', error);
      toast({
        title: "Error",
        description: "Failed to fetch partner sections",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createPartnerSection = async (sectionData: Omit<PartnerSection, 'id' | 'created_at' | 'updated_at'>): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('cms_partner_sections')
        .insert([sectionData]);

      if (error) {
        console.error('Error creating partner section:', error);
        toast({
          title: "Error",
          description: "Failed to create partner section",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Partner section created successfully",
      });
      
      await fetchPartnerSections();
      return true;
    } catch (error) {
      console.error('Error creating partner section:', error);
      toast({
        title: "Error",
        description: "Failed to create partner section",
        variant: "destructive",
      });
      return false;
    }
  };

  const updatePartnerSection = async (id: string, sectionData: Partial<PartnerSection>): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('cms_partner_sections')
        .update(sectionData)
        .eq('id', id);

      if (error) {
        console.error('Error updating partner section:', error);
        toast({
          title: "Error",
          description: "Failed to update partner section",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Partner section updated successfully",
      });
      
      await fetchPartnerSections();
      return true;
    } catch (error) {
      console.error('Error updating partner section:', error);
      toast({
        title: "Error",
        description: "Failed to update partner section",
        variant: "destructive",
      });
      return false;
    }
  };

  const deletePartnerSection = async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('cms_partner_sections')
        .update({ is_active: false })
        .eq('id', id);

      if (error) {
        console.error('Error deleting partner section:', error);
        toast({
          title: "Error",
          description: "Failed to delete partner section",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Partner section deleted successfully",
      });
      
      await fetchPartnerSections();
      return true;
    } catch (error) {
      console.error('Error deleting partner section:', error);
      toast({
        title: "Error",
        description: "Failed to delete partner section",
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    fetchPartnerSections();
  }, [fetchPartnerSections]);

  return {
    partnerSections,
    loading,
    fetchPartnerSections,
    createPartnerSection,
    updatePartnerSection,
    deletePartnerSection,
  };
};