import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface CMSPage {
  id: string;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  content_type: 'text' | 'pdf';
  pdf_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useCMSPages = () => {
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cms_pages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pages:', error);
        toast({
          title: "Error",
          description: "Failed to fetch pages",
          variant: "destructive",
        });
        return;
      }

      setPages((data as CMSPage[]) || []);
    } catch (error) {
      console.error('Error fetching pages:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pages",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createPage = async (pageData: Omit<CMSPage, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { error } = await supabase
        .from('cms_pages')
        .insert(pageData);

      if (error) {
        console.error('Error creating page:', error);
        toast({
          title: "Error",
          description: "Failed to create page",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: "Page created successfully",
      });

      await fetchPages();
    } catch (error) {
      console.error('Error creating page:', error);
      toast({
        title: "Error",
        description: "Failed to create page",
        variant: "destructive",
      });
    }
  };

  const updatePage = async (id: string, updates: Partial<Omit<CMSPage, 'id' | 'created_at' | 'updated_at'>>) => {
    try {
      const { error } = await supabase
        .from('cms_pages')
        .update(updates)
        .eq('id', id);

      if (error) {
        console.error('Error updating page:', error);
        toast({
          title: "Error",
          description: "Failed to update page",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: "Page updated successfully",
      });

      await fetchPages();
    } catch (error) {
      console.error('Error updating page:', error);
      toast({
        title: "Error",
        description: "Failed to update page",
        variant: "destructive",
      });
    }
  };

  const deletePage = async (id: string) => {
    try {
      const { error } = await supabase
        .from('cms_pages')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting page:', error);
        toast({
          title: "Error",
          description: "Failed to delete page",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: "Page deleted successfully",
      });

      await fetchPages();
    } catch (error) {
      console.error('Error deleting page:', error);
      toast({
        title: "Error",
        description: "Failed to delete page",
        variant: "destructive",
      });
    }
  };

  const uploadPDF = async (file: File): Promise<string> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `pages/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('cms-assets')
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('cms-assets')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading PDF:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  return {
    pages,
    loading,
    fetchPages,
    createPage,
    updatePage,
    deletePage,
    uploadPDF,
  };
};