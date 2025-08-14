import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface CMSSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  setting_type: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useCMSSettings = () => {
  const [settings, setSettings] = useState<CMSSetting[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cms_settings')
        .select('*')
        .eq('is_active', true)
        .order('setting_key', { ascending: true });

      if (error) {
        console.error('Error fetching CMS settings:', error);
        toast({
          title: "Error",
          description: "Failed to fetch settings",
          variant: "destructive",
        });
        return;
      }

      setSettings(data || []);
    } catch (error) {
      console.error('Error fetching CMS settings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch settings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSetting = async (settingKey: string, settingValue: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('cms_settings')
        .upsert(
          {
            setting_key: settingKey,
            setting_value: settingValue,
            setting_type: 'boolean',
          },
          {
            onConflict: 'setting_key'
          }
        );

      if (error) {
        console.error('Error updating CMS setting:', error);
        toast({
          title: "Error",
          description: "Failed to update setting",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Setting updated successfully",
      });

      // Refresh settings
      await fetchSettings();
      return true;
    } catch (error) {
      console.error('Error updating CMS setting:', error);
      toast({
        title: "Error",
        description: "Failed to update setting",
        variant: "destructive",
      });
      return false;
    }
  };

  const getSetting = (key: string): string | null => {
    const setting = settings.find(s => s.setting_key === key);
    return setting?.setting_value || null;
  };

  const getBooleanSetting = (key: string): boolean => {
    const value = getSetting(key);
    return value === 'true';
  };

  // Auto-fetch settings on hook initialization
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return {
    settings,
    loading,
    fetchSettings,
    updateSetting,
    getSetting,
    getBooleanSetting,
  };
};