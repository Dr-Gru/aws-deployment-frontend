import { useState, useEffect, useCallback, useRef } from 'react';
import { dashboardService } from '@/services/dashboardService';

// Define the types for different tab data
export interface TabData {
  [key: string]: any;
}

export const useAdminTabData = (activeTab: string) => {
  const [tabData, setTabData] = useState<TabData>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const fetchingRef = useRef<Set<string>>(new Set());

  // Fetch data for specific tabs
  const fetchTabData = useCallback(async (tab: string) => {
    // Check if already fetching to prevent duplicate requests
    if (fetchingRef.current.has(tab)) {
      return;
    }

    fetchingRef.current.add(tab);
    setLoading(prev => ({ ...prev, [tab]: true }));
    setErrors(prev => ({ ...prev, [tab]: null }));

    try {
      let data: any = null;

      switch (tab) {
        case 'users':
          // Fetch user management data
          const usersResponse = await dashboardService.getUsersByRole('all');
          if (usersResponse.success) {
            data = usersResponse.data;
          }
          break;

        case 'verification':
          // Fetch pending verifications
          const verificationResponse = await dashboardService.getPendingVerifications();
          if (verificationResponse.success) {
            data = verificationResponse.data;
          }
          break;

        case 'analytics':
          // Fetch analytics data
          const analyticsResponse = await dashboardService.getAdminStats();
          if (analyticsResponse.success) {
            data = analyticsResponse.data;
          }
          break;

        case 'commission':
          // Fetch commission settings data
          // You can add specific commission data fetching here
          data = { message: 'Commission data loaded' };
          break;

        case 'flash-sales':
          // Fetch flash sales data
          // You can add specific flash sales data fetching here
          data = { message: 'Flash sales data loaded' };
          break;

        case 'system':
          // Fetch system management data
          // You can add specific system data fetching here
          data = { message: 'System data loaded' };
          break;

        case 'notifications':
          // Fetch notifications data
          // You can add specific notifications data fetching here
          data = { message: 'Notifications data loaded' };
          break;

        case 'cms':
          // Fetch CMS data
          // You can add specific CMS data fetching here
          data = { message: 'CMS data loaded' };
          break;

        default:
          // For overview tab, we don't need additional data fetching
          // as it uses the existing useAdminStats hook
          data = null;
          break;
      }

      if (data !== null) {
        setTabData(prev => ({ ...prev, [tab]: data }));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : `Failed to fetch ${tab} data`;
      setErrors(prev => ({ ...prev, [tab]: errorMessage }));
      console.error(`Error fetching ${tab} data:`, error);
    } finally {
      fetchingRef.current.delete(tab);
      setLoading(prev => ({ ...prev, [tab]: false }));
    }
  }, []); // Remove loading from dependencies to prevent infinite loop

  // Fetch data when tab changes
  useEffect(() => {
    if (activeTab && activeTab !== 'overview') {
      fetchTabData(activeTab);
    }
  }, [activeTab, fetchTabData]);

  // Get data for a specific tab
  const getTabData = (tab: string) => tabData[tab] || null;
  
  // Get loading state for a specific tab
  const getTabLoading = (tab: string) => loading[tab] || false;
  
  // Get error for a specific tab
  const getTabError = (tab: string) => errors[tab] || null;

  // Refresh data for a specific tab
  const refreshTabData = (tab: string) => {
    fetchTabData(tab);
  };

  return {
    tabData,
    loading,
    errors,
    getTabData,
    getTabLoading,
    getTabError,
    refreshTabData,
  };
};
