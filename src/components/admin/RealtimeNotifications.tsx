import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  AlertTriangle, 
  Shield, 
  Activity, 
  Server, 
  Users, 
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  EyeOff,
  Settings,
  Trash2,
  Send,
  Filter,
  Search,
  RefreshCw
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface SystemAlert {
  id: string;
  type: 'security' | 'performance' | 'system' | 'business' | 'error';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  message: string;
  source: string;
  metadata?: Record<string, any>;
  acknowledged: boolean;
  created_at: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
}

interface NotificationSettings {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  alert_thresholds: {
    error_rate_threshold: number;
    response_time_threshold: number;
    failed_login_threshold: number;
    high_volume_threshold: number;
  };
  notification_channels: {
    security_alerts: string[];
    performance_alerts: string[];
    system_alerts: string[];
    business_alerts: string[];
  };
}

const RealtimeNotifications = () => {
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<SystemAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<NotificationSettings>({
    email_notifications: true,
    push_notifications: true,
    sms_notifications: false,
    alert_thresholds: {
      error_rate_threshold: 5,
      response_time_threshold: 2000,
      failed_login_threshold: 5,
      high_volume_threshold: 1000
    },
    notification_channels: {
      security_alerts: ['email', 'push'],
      performance_alerts: ['email'],
      system_alerts: ['email', 'push'],
      business_alerts: ['email']
    }
  });

  // Filters
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Dialog states
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [createAlertDialogOpen, setCreateAlertDialogOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<SystemAlert | null>(null);

  // Real-time subscription
  useEffect(() => {
    loadAlerts();
    loadSettings();
    setupRealtimeSubscription();
    
    // Simulate real-time alerts for demo
    const interval = setInterval(() => {
      generateMockAlert();
    }, 30000); // Generate a new alert every 30 seconds

    return () => {
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    filterAlerts();
  }, [alerts, typeFilter, severityFilter, statusFilter, searchTerm]);

  const loadAlerts = async () => {
    try {
      // In a real implementation, these would come from a system_alerts table
      const mockAlerts: SystemAlert[] = [
        {
          id: '1',
          type: 'security',
          severity: 'high',
          title: 'Multiple Failed Login Attempts',
          message: 'User attempted to login 8 times with invalid credentials from IP 192.168.1.100',
          source: 'Auth Service',
          acknowledged: false,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          metadata: { ip: '192.168.1.100', attempts: 8, user_email: 'test@example.com' }
        },
        {
          id: '2',
          type: 'performance',
          severity: 'medium',
          title: 'High Response Time Detected',
          message: 'API response time exceeded 3000ms for /api/products endpoint',
          source: 'API Monitor',
          acknowledged: false,
          created_at: new Date(Date.now() - 7200000).toISOString(),
          metadata: { endpoint: '/api/products', response_time: 3200, threshold: 2000 }
        },
        {
          id: '3',
          type: 'system',
          severity: 'critical',
          title: 'Database Connection Pool Exhausted',
          message: 'Database connection pool reached maximum capacity (100 connections)',
          source: 'Database Monitor',
          acknowledged: true,
          acknowledged_at: new Date(Date.now() - 1800000).toISOString(),
          acknowledged_by: 'admin@platform.com',
          created_at: new Date(Date.now() - 10800000).toISOString(),
          metadata: { pool_size: 100, active_connections: 100 }
        },
        {
          id: '4',
          type: 'business',
          severity: 'info',
          title: 'Daily Revenue Target Achieved',
          message: 'Platform has achieved 110% of daily revenue target ($12,000)',
          source: 'Revenue Monitor',
          acknowledged: false,
          created_at: new Date(Date.now() - 14400000).toISOString(),
          metadata: { target: 10000, actual: 13200, percentage: 132 }
        },
        {
          id: '5',
          type: 'error',
          severity: 'high',
          title: 'Payment Processing Failure Rate Spike',
          message: 'Payment failure rate increased to 8% (normal: 2%)',
          source: 'Payment Gateway',
          acknowledged: false,
          created_at: new Date(Date.now() - 18000000).toISOString(),
          metadata: { failure_rate: 8, normal_rate: 2, total_transactions: 245 }
        }
      ];

      setAlerts(mockAlerts);
    } catch (error) {
      console.error('Error loading alerts:', error);
      toast({
        title: "Error",
        description: "Failed to load system alerts.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = () => {
    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const setupRealtimeSubscription = () => {
    // In a real implementation, this would subscribe to database changes
    console.log('Setting up real-time subscription for system alerts...');
    
    // Simulate real-time updates
    const channel = supabase.channel('system-alerts');
    
    // This would be used for real database subscriptions:
    /*
    channel
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'system_alerts' },
        (payload) => {
          console.log('New alert received:', payload);
          const newAlert = payload.new as SystemAlert;
          setAlerts(prev => [newAlert, ...prev]);
          
          // Show toast notification
          toast({
            title: `${newAlert.severity.toUpperCase()}: ${newAlert.title}`,
            description: newAlert.message,
            variant: newAlert.severity === 'critical' || newAlert.severity === 'high' ? 'destructive' : 'default',
          });
        }
      )
      .subscribe();
    */
  };

  const generateMockAlert = () => {
    const alertTypes = ['security', 'performance', 'system', 'business', 'error'] as const;
    const severities = ['critical', 'high', 'medium', 'low', 'info'] as const;
    
    const mockAlerts = [
      {
        type: 'security',
        severity: 'medium',
        title: 'Suspicious Login Pattern Detected',
        message: 'Unusual login pattern detected from multiple geographic locations',
        source: 'Security Monitor'
      },
      {
        type: 'performance',
        severity: 'low',
        title: 'Memory Usage Increased',
        message: 'Server memory usage reached 75% of capacity',
        source: 'System Monitor'
      },
      {
        type: 'business',
        severity: 'info',
        title: 'New Business Registration',
        message: 'A new beauty salon has registered for verification',
        source: 'Registration Service'
      }
    ];

    const randomAlert = mockAlerts[Math.floor(Math.random() * mockAlerts.length)];
    
    const newAlert: SystemAlert = {
      id: Date.now().toString(),
      type: randomAlert.type as any,
      severity: randomAlert.severity as any,
      title: randomAlert.title,
      message: randomAlert.message,
      source: randomAlert.source,
      acknowledged: false,
      created_at: new Date().toISOString()
    };

    setAlerts(prev => [newAlert, ...prev]);
    
    // Show toast notification for new alerts
    if (newAlert.severity === 'critical' || newAlert.severity === 'high') {
      toast({
        title: `${newAlert.severity.toUpperCase()}: ${newAlert.title}`,
        description: newAlert.message,
        variant: "destructive",
      });
    }
  };

  const filterAlerts = () => {
    let filtered = alerts;

    if (typeFilter !== 'all') {
      filtered = filtered.filter(alert => alert.type === typeFilter);
    }

    if (severityFilter !== 'all') {
      filtered = filtered.filter(alert => alert.severity === severityFilter);
    }

    if (statusFilter === 'acknowledged') {
      filtered = filtered.filter(alert => alert.acknowledged);
    } else if (statusFilter === 'unacknowledged') {
      filtered = filtered.filter(alert => !alert.acknowledged);
    }

    if (searchTerm) {
      filtered = filtered.filter(alert =>
        alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.source.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredAlerts(filtered);
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { 
            ...alert, 
            acknowledged: true, 
            acknowledged_at: new Date().toISOString(),
            acknowledged_by: 'admin@platform.com'
          }
        : alert
    ));
    
    toast({
      title: "Alert Acknowledged",
      description: "The alert has been marked as acknowledged.",
    });
  };

  const deleteAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    toast({
      title: "Alert Deleted",
      description: "The alert has been removed from the system.",
    });
  };

  const saveSettings = () => {
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    setSettingsDialogOpen(false);
    toast({
      title: "Settings Saved",
      description: "Notification settings have been updated successfully.",
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'security': return <Shield className="h-4 w-4" />;
      case 'performance': return <Activity className="h-4 w-4" />;
      case 'system': return <Server className="h-4 w-4" />;
      case 'business': return <DollarSign className="h-4 w-4" />;
      case 'error': return <XCircle className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      case 'info': return 'outline';
      default: return 'secondary';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'security': return 'destructive';
      case 'performance': return 'default';
      case 'system': return 'secondary';
      case 'business': return 'default';
      case 'error': return 'destructive';
      default: return 'secondary';
    }
  };

  const unacknowledgedCount = alerts.filter(alert => !alert.acknowledged).length;
  const criticalCount = alerts.filter(alert => alert.severity === 'critical' && !alert.acknowledged).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Real-time Notifications</h2>
          <p className="text-muted-foreground">Monitor system alerts and notifications</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
          </Dialog>
          <Button onClick={loadAlerts}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Alert Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-xs text-muted-foreground">All system alerts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unacknowledged</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{unacknowledgedCount}</div>
            <p className="text-xs text-muted-foreground">Requiring attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
            <p className="text-xs text-muted-foreground">Critical severity</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Acknowledged</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {alerts.filter(alert => alert.acknowledged).length}
            </div>
            <p className="text-xs text-muted-foreground">Resolved alerts</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search">Search Alerts</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by title, message, or source..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="type-filter">Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger id="type-filter" className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                  <SelectItem value="performance">Performance</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="severity-filter">Severity</Label>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger id="severity-filter" className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status-filter">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="status-filter" className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="unacknowledged">Unacknowledged</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <Card>
        <CardHeader>
          <CardTitle>System Alerts ({filteredAlerts.length})</CardTitle>
          <CardDescription>Live system notifications and alerts</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <div key={alert.id} className={`p-4 border rounded-lg ${alert.acknowledged ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="mt-1">
                        {getTypeIcon(alert.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold">{alert.title}</h4>
                          <Badge variant={getTypeColor(alert.type)} className="capitalize">
                            {alert.type}
                          </Badge>
                          <Badge variant={getSeverityColor(alert.severity)}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          {alert.acknowledged && (
                            <Badge variant="outline">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Acknowledged
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{alert.message}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Source: {alert.source}</span>
                          <span>
                            <Clock className="h-3 w-3 inline mr-1" />
                            {new Date(alert.created_at).toLocaleString()}
                          </span>
                          {alert.acknowledged_at && (
                            <span>
                              Acknowledged by {alert.acknowledged_by} at {new Date(alert.acknowledged_at).toLocaleString()}
                            </span>
                          )}
                        </div>
                        {alert.metadata && (
                          <div className="mt-2 text-xs">
                            <details className="cursor-pointer">
                              <summary className="text-muted-foreground hover:text-foreground">
                                Show metadata
                              </summary>
                              <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                                {JSON.stringify(alert.metadata, null, 2)}
                              </pre>
                            </details>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {!alert.acknowledged && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => acknowledgeAlert(alert.id)}
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Acknowledge
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => deleteAlert(alert.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredAlerts.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No alerts found matching your filters.</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Notification Settings Dialog */}
      <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Notification Settings</DialogTitle>
            <DialogDescription>Configure how you receive system notifications</DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div>
              <Label className="text-base font-semibold">Notification Channels</Label>
              <div className="space-y-3 mt-3">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={settings.email_notifications}
                    onCheckedChange={(checked) => setSettings({
                      ...settings,
                      email_notifications: checked
                    })}
                  />
                  <Label>Email Notifications</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={settings.push_notifications}
                    onCheckedChange={(checked) => setSettings({
                      ...settings,
                      push_notifications: checked
                    })}
                  />
                  <Label>Push Notifications</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={settings.sms_notifications}
                    onCheckedChange={(checked) => setSettings({
                      ...settings,
                      sms_notifications: checked
                    })}
                  />
                  <Label>SMS Notifications</Label>
                </div>
              </div>
            </div>

            <div>
              <Label className="text-base font-semibold">Alert Thresholds</Label>
              <div className="grid gap-4 md:grid-cols-2 mt-3">
                <div>
                  <Label htmlFor="error-rate">Error Rate Threshold (%)</Label>
                  <Input
                    id="error-rate"
                    type="number"
                    value={settings.alert_thresholds.error_rate_threshold}
                    onChange={(e) => setSettings({
                      ...settings,
                      alert_thresholds: {
                        ...settings.alert_thresholds,
                        error_rate_threshold: Number(e.target.value)
                      }
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="response-time">Response Time Threshold (ms)</Label>
                  <Input
                    id="response-time"
                    type="number"
                    value={settings.alert_thresholds.response_time_threshold}
                    onChange={(e) => setSettings({
                      ...settings,
                      alert_thresholds: {
                        ...settings.alert_thresholds,
                        response_time_threshold: Number(e.target.value)
                      }
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="failed-login">Failed Login Threshold</Label>
                  <Input
                    id="failed-login"
                    type="number"
                    value={settings.alert_thresholds.failed_login_threshold}
                    onChange={(e) => setSettings({
                      ...settings,
                      alert_thresholds: {
                        ...settings.alert_thresholds,
                        failed_login_threshold: Number(e.target.value)
                      }
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="high-volume">High Volume Threshold</Label>
                  <Input
                    id="high-volume"
                    type="number"
                    value={settings.alert_thresholds.high_volume_threshold}
                    onChange={(e) => setSettings({
                      ...settings,
                      alert_thresholds: {
                        ...settings.alert_thresholds,
                        high_volume_threshold: Number(e.target.value)
                      }
                    })}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setSettingsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveSettings}>
                Save Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RealtimeNotifications;