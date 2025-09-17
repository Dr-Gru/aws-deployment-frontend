import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { cmsService, CMSPage, CreateCMSPageData, UpdateCMSPageData } from '@/services/cmsService';

export const useCMSPages = () => {
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await cmsService.getAllCmsPages();
      
      if (response.success) {
        setPages(response.data || []);
      } else {
        throw new Error(response.error || 'Failed to fetch pages');
      }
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

  const createPage = async (pageData: CreateCMSPageData) => {
    try {
      const response = await cmsService.createCmsPage(pageData);

      if (response.success) {
        setPages(prev => [response.data, ...prev]);
        toast({
          title: "Success",
          description: "Page created successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create page');
      }
    } catch (error) {
      console.error('Error creating page:', error);
      toast({
        title: "Error",
        description: "Failed to create page",
        variant: "destructive",
      });
      return null;
    }
  };

  const updatePage = async (id: string, updates: UpdateCMSPageData) => {
    try {
      const response = await cmsService.updateCmsPage(id, updates);

      if (response.success) {
        setPages(prev => prev.map(page => page.id === id ? response.data : page));
        toast({
          title: "Success",
          description: "Page updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update page');
      }
    } catch (error) {
      console.error('Error updating page:', error);
      toast({
        title: "Error",
        description: "Failed to update page",
        variant: "destructive",
      });
      return null;
    }
  };

  const deletePage = async (id: string) => {
    try {
      const response = await cmsService.deleteCmsPage(id);

      if (response.success) {
        setPages(prev => prev.filter(page => page.id !== id));
        toast({
          title: "Success",
          description: "Page deleted successfully",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete page');
      }
    } catch (error) {
      console.error('Error deleting page:', error);
      toast({
        title: "Error",
        description: "Failed to delete page",
        variant: "destructive",
      });
      return false;
    }
  };

  const uploadPDF = async (file: File): Promise<string> => {
    try {
      const url = await cmsService.uploadImage(file, 'pages');
      return url;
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