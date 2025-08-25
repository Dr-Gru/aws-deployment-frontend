import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AuditLog {
  id: string;
  admin_id: string | null;
  action_type: string;
  action_category: string;
  action_description: string;
  target_user_id?: string;
  target_resource_type?: string;
  target_resource_id?: string;
  ip_address?: string | null;
  user_agent?: string;
  device_info: any;
  geolocation: any;
  session_id?: string;
  page_route?: string;
  severity_level: string;
  metadata: any;
  created_at: string;
  admin_profile?: {
    email: string;
    full_name: string;
  };
  target_profile?: {
    email: string;
    full_name: string;
    business_name: string;
  };
}

interface AuditFilters {
  actionType?: string;
  category?: string;
  severity?: string;
  dateFrom?: string;
  dateTo?: string;
  adminId?: string;
  ipAddress?: string;
}

export function useAuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<AuditFilters>({});
  const { toast } = useToast();

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('comprehensive_audit_logs')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply filters
      if (filters.actionType) {
        query = query.eq('action_type', filters.actionType);
      }
      if (filters.category) {
        query = query.eq('action_category', filters.category);
      }
      if (filters.severity) {
        query = query.eq('severity_level', filters.severity);
      }
      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom);
      }
      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo);
      }
      if (filters.adminId) {
        query = query.eq('admin_id', filters.adminId);
      }
      if (filters.ipAddress) {
        query = query.eq('ip_address', filters.ipAddress);
      }

      const { data, error } = await query.limit(100);

      if (error) throw error;
      
      // Fetch admin and target profiles separately to avoid join issues
      const logsWithProfiles = await Promise.all((data || []).map(async (log) => {
        const logWithProfiles = { ...log } as any;
        
        // Fetch admin profile if admin_id exists
        if (log.admin_id) {
          const { data: adminProfile } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', log.admin_id)
            .maybeSingle();
          
          if (adminProfile) {
            logWithProfiles.admin_profile = adminProfile;
          }
        }
        
        // Fetch target profile if target_user_id exists
        if (log.target_user_id) {
          const { data: targetProfile } = await supabase
            .from('profiles')
            .select('email, full_name, business_name')
            .eq('id', log.target_user_id)
            .maybeSingle();
            
          if (targetProfile) {
            logWithProfiles.target_profile = targetProfile;
          }
        }
        
        return logWithProfiles;
      }));
      
      setLogs(logsWithProfiles as AuditLog[]);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      toast({
        title: "Error",
        description: "Failed to fetch audit logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const logAdminAction = async (
    actionType: string,
    actionCategory: string,
    actionDescription: string,
    options?: {
      targetUserId?: string;
      targetResourceType?: string;
      targetResourceId?: string;
      severityLevel?: string;
      metadata?: any;
    }
  ) => {
    try {
      // Get device info
      const deviceInfo = {
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform,
        screen: {
          width: screen.width,
          height: screen.height,
        },
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };

      // Get geolocation if available
      let geolocation = {};
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
          });
          geolocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          };
        } catch (error) {
          console.log('Geolocation not available');
        }
      }

      const { data, error } = await supabase.rpc('log_admin_action', {
        p_action_type: actionType,
        p_action_category: actionCategory,
        p_action_description: actionDescription,
        p_target_user_id: options?.targetUserId || null,
        p_target_resource_type: options?.targetResourceType || null,
        p_target_resource_id: options?.targetResourceId || null,
        p_ip_address: null, // Will be captured by edge function
        p_user_agent: navigator.userAgent,
        p_device_info: deviceInfo,
        p_geolocation: geolocation,
        p_session_id: null, // Will be managed by session system
        p_page_route: window.location.pathname,
        p_severity_level: options?.severityLevel || 'info',
        p_metadata: options?.metadata || {},
      });

      if (error) throw error;
      
      // Refresh logs to show the new entry
      await fetchAuditLogs();
      
      return data;
    } catch (error) {
      console.error('Error logging admin action:', error);
      throw error;
    }
  };

  const exportAuditLogs = async (format: 'csv' | 'json' = 'csv') => {
    try {
      if (logs.length === 0) {
        toast({
          title: "No Data",
          description: "No audit logs available to export",
          variant: "destructive",
        });
        return;
      }

      const dataToExport = logs.map(log => ({
        timestamp: log.created_at,
        admin_email: log.admin_profile?.email || 'Unknown',
        admin_name: log.admin_profile?.full_name || 'Unknown',
        action_type: log.action_type,
        action_category: log.action_category,
        action_description: log.action_description,
        target_user: log.target_profile?.email || 'N/A',
        target_business: log.target_profile?.business_name || 'N/A',
        ip_address: log.ip_address || 'N/A',
        severity: log.severity_level,
        page_route: log.page_route || 'N/A',
        metadata: JSON.stringify(log.metadata),
      }));

      if (format === 'csv' && dataToExport.length > 0) {
        const csv = [
          Object.keys(dataToExport[0]).join(','),
          ...dataToExport.map(row => Object.values(row).map(val => `"${val}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        const json = JSON.stringify(dataToExport, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      }

      toast({
        title: "Success",
        description: `Audit logs exported as ${format.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Error exporting audit logs:', error);
      toast({
        title: "Error",
        description: "Failed to export audit logs",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [filters]);

  return {
    logs,
    loading,
    filters,
    setFilters,
    fetchAuditLogs,
    logAdminAction,
    exportAuditLogs,
  };
}