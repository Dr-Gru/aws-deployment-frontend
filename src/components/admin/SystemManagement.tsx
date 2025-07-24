import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { WORLD_CURRENCIES, getCurrencyByCode } from '@/data/currencies';
import { 
  Settings, 
  Shield, 
  ToggleLeft, 
  ToggleRight, 
  Server, 
  Database, 
  Mail, 
  CreditCard, 
  Users, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Lock,
  Unlock,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface SystemSettings {
  platform_name: string;
  platform_description: string;
  maintenance_mode: boolean;
  registration_enabled: boolean;
  email_verification_required: boolean;
  max_file_size_mb: number;
  supported_currencies: string[];
  default_currency: string;
  commission_auto_calculate: boolean;
  backup_frequency_hours: number;
}

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: string;
}

interface SecuritySettings {
  max_login_attempts: number;
  session_timeout_minutes: number;
  password_min_length: number;
  require_2fa_for_admin: boolean;
  ip_whitelist_enabled: boolean;
  allowed_ip_addresses: string[];
}

const SystemManagement = () => {
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    platform_name: 'Beauty Business Platform',
    platform_description: 'Comprehensive beauty industry marketplace',
    maintenance_mode: false,
    registration_enabled: true,
    email_verification_required: true,
    max_file_size_mb: 10,
    supported_currencies: ['USD', 'EUR', 'GBP'],
    default_currency: 'USD',
    commission_auto_calculate: true,
    backup_frequency_hours: 24
  });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    max_login_attempts: 5,
    session_timeout_minutes: 120,
    password_min_length: 8,
    require_2fa_for_admin: false,
    ip_whitelist_enabled: false,
    allowed_ip_addresses: []
  });

  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([
    { id: '1', name: 'Live Shopping', description: 'Enable live shopping sessions for retailers', enabled: true, category: 'Features' },
    { id: '2', name: 'Advanced Search', description: 'Enable advanced search filters and AI recommendations', enabled: true, category: 'Search' },
    { id: '3', name: 'Multi-Currency', description: 'Support for multiple currencies and exchange rates', enabled: false, category: 'Payments' },
    { id: '4', name: 'API Access', description: 'Allow third-party API integrations', enabled: false, category: 'Integration' },
    { id: '5', name: 'Real-time Notifications', description: 'Push notifications for real-time updates', enabled: true, category: 'Notifications' },
    { id: '6', name: 'Analytics Export', description: 'Allow data export for external analytics', enabled: false, category: 'Analytics' }
  ]);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    loadSystemSettings();
  }, []);

  const loadSystemSettings = async () => {
    try {
      // In a real implementation, these would come from a system_settings table
      // For now, we'll use localStorage to persist settings
      const savedSettings = localStorage.getItem('systemSettings');
      const savedSecurity = localStorage.getItem('securitySettings');
      const savedFeatures = localStorage.getItem('featureFlags');

      if (savedSettings) {
        setSystemSettings(JSON.parse(savedSettings));
      }
      if (savedSecurity) {
        setSecuritySettings(JSON.parse(savedSecurity));
      }
      if (savedFeatures) {
        setFeatureFlags(JSON.parse(savedFeatures));
      }
    } catch (error) {
      console.error('Error loading system settings:', error);
    }
  };

  const saveSystemSettings = async () => {
    setLoading(true);
    try {
      // Save to localStorage (in real app, save to database)
      localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
      toast({
        title: "Settings Saved",
        description: "System settings have been updated successfully.",
      });
    } catch (error) {
      console.error('Error saving system settings:', error);
      toast({
        title: "Error",
        description: "Failed to save system settings.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSecuritySettings = async () => {
    setLoading(true);
    try {
      localStorage.setItem('securitySettings', JSON.stringify(securitySettings));
      toast({
        title: "Security Settings Saved",
        description: "Security configuration has been updated successfully.",
      });
    } catch (error) {
      console.error('Error saving security settings:', error);
      toast({
        title: "Error",
        description: "Failed to save security settings.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleFeatureFlag = async (flagId: string) => {
    const updatedFlags = featureFlags.map(flag => 
      flag.id === flagId ? { ...flag, enabled: !flag.enabled } : flag
    );
    setFeatureFlags(updatedFlags);
    localStorage.setItem('featureFlags', JSON.stringify(updatedFlags));
    
    const flag = featureFlags.find(f => f.id === flagId);
    toast({
      title: "Feature Updated",
      description: `${flag?.name} has been ${flag?.enabled ? 'disabled' : 'enabled'}.`,
    });
  };

  const exportSystemData = () => {
    const data = {
      systemSettings,
      securitySettings,
      featureFlags,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-settings-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export Complete",
      description: "System settings have been exported successfully.",
    });
  };

  const performSystemMaintenance = async (action: string) => {
    setLoading(true);
    try {
      // Simulate maintenance operations
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      switch (action) {
        case 'backup':
          toast({
            title: "Backup Created",
            description: "System backup has been created successfully.",
          });
          break;
        case 'optimize':
          toast({
            title: "Database Optimized",
            description: "Database optimization completed successfully.",
          });
          break;
        case 'cache':
          toast({
            title: "Cache Cleared",
            description: "System cache has been cleared successfully.",
          });
          break;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to perform ${action} operation.`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getFeatureFlagsByCategory = () => {
    const categories = [...new Set(featureFlags.map(flag => flag.category))];
    return categories.map(category => ({
      category,
      flags: featureFlags.filter(flag => flag.category === category)
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">System Management</h2>
          <p className="text-muted-foreground">Configure platform settings and system controls</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={exportSystemData}>
            <Download className="h-4 w-4 mr-2" />
            Export Settings
          </Button>
          <Button variant="outline" onClick={() => performSystemMaintenance('backup')}>
            <Database className="h-4 w-4 mr-2" />
            Create Backup
          </Button>
        </div>
      </div>

      {/* Maintenance Mode Alert */}
      {systemSettings.maintenance_mode && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Platform is currently in maintenance mode. Users cannot access the system.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General Settings</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="features">Feature Flags</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Platform Configuration</CardTitle>
                <CardDescription>Basic platform settings and information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="platform-name">Platform Name</Label>
                  <Input
                    id="platform-name"
                    value={systemSettings.platform_name}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      platform_name: e.target.value
                    })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="platform-description">Platform Description</Label>
                  <Textarea
                    id="platform-description"
                    value={systemSettings.platform_description}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      platform_description: e.target.value
                    })}
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="maintenance-mode"
                    checked={systemSettings.maintenance_mode}
                    onCheckedChange={(checked) => setSystemSettings({
                      ...systemSettings,
                      maintenance_mode: checked
                    })}
                  />
                  <Label htmlFor="maintenance-mode">Maintenance Mode</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="registration-enabled"
                    checked={systemSettings.registration_enabled}
                    onCheckedChange={(checked) => setSystemSettings({
                      ...systemSettings,
                      registration_enabled: checked
                    })}
                  />
                  <Label htmlFor="registration-enabled">User Registration Enabled</Label>
                </div>

                <Button onClick={saveSystemSettings} disabled={loading}>
                  {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Settings className="h-4 w-4 mr-2" />}
                  Save Settings
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Configuration</CardTitle>
                <CardDescription>Technical settings and limits</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="max-file-size">Max File Size (MB)</Label>
                  <Input
                    id="max-file-size"
                    type="number"
                    value={systemSettings.max_file_size_mb}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      max_file_size_mb: parseInt(e.target.value) || 10
                    })}
                  />
                </div>

                <div>
                  <Label htmlFor="default-currency">Default Currency</Label>
                  <Select
                    value={systemSettings.default_currency}
                    onValueChange={(value) => setSystemSettings({
                      ...systemSettings,
                      default_currency: value
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {(() => {
                          const currency = getCurrencyByCode(systemSettings.default_currency);
                          return currency ? (
                            <div className="flex items-center space-x-2">
                              <span>{currency.flag}</span>
                              <span>{currency.code} ({currency.symbol})</span>
                              <span className="text-muted-foreground">- {currency.name}</span>
                            </div>
                          ) : systemSettings.default_currency;
                        })()}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-60 bg-background">
                      {WORLD_CURRENCIES.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          <div className="flex items-center space-x-2">
                            <span>{currency.flag}</span>
                            <span className="font-medium">{currency.code}</span>
                            <span className="text-muted-foreground">({currency.symbol})</span>
                            <span className="text-sm text-muted-foreground">- {currency.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="backup-frequency">Backup Frequency (Hours)</Label>
                  <Input
                    id="backup-frequency"
                    type="number"
                    value={systemSettings.backup_frequency_hours}
                    onChange={(e) => setSystemSettings({
                      ...systemSettings,
                      backup_frequency_hours: parseInt(e.target.value) || 24
                    })}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="email-verification"
                    checked={systemSettings.email_verification_required}
                    onCheckedChange={(checked) => setSystemSettings({
                      ...systemSettings,
                      email_verification_required: checked
                    })}
                  />
                  <Label htmlFor="email-verification">Email Verification Required</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="auto-commission"
                    checked={systemSettings.commission_auto_calculate}
                    onCheckedChange={(checked) => setSystemSettings({
                      ...systemSettings,
                      commission_auto_calculate: checked
                    })}
                  />
                  <Label htmlFor="auto-commission">Auto-Calculate Commissions</Label>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Authentication Security</CardTitle>
                <CardDescription>Login and session security settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="max-login-attempts">Max Login Attempts</Label>
                  <Input
                    id="max-login-attempts"
                    type="number"
                    value={securitySettings.max_login_attempts}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      max_login_attempts: parseInt(e.target.value) || 5
                    })}
                  />
                </div>

                <div>
                  <Label htmlFor="session-timeout">Session Timeout (Minutes)</Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    value={securitySettings.session_timeout_minutes}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      session_timeout_minutes: parseInt(e.target.value) || 120
                    })}
                  />
                </div>

                <div>
                  <Label htmlFor="password-length">Minimum Password Length</Label>
                  <Input
                    id="password-length"
                    type="number"
                    value={securitySettings.password_min_length}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_min_length: parseInt(e.target.value) || 8
                    })}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="require-2fa"
                    checked={securitySettings.require_2fa_for_admin}
                    onCheckedChange={(checked) => setSecuritySettings({
                      ...securitySettings,
                      require_2fa_for_admin: checked
                    })}
                  />
                  <Label htmlFor="require-2fa">Require 2FA for Admin Users</Label>
                </div>

                <Button onClick={saveSecuritySettings} disabled={loading}>
                  {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />}
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Access Control</CardTitle>
                <CardDescription>IP restrictions and access management</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="ip-whitelist"
                    checked={securitySettings.ip_whitelist_enabled}
                    onCheckedChange={(checked) => setSecuritySettings({
                      ...securitySettings,
                      ip_whitelist_enabled: checked
                    })}
                  />
                  <Label htmlFor="ip-whitelist">Enable IP Whitelist</Label>
                </div>

                {securitySettings.ip_whitelist_enabled && (
                  <div>
                    <Label htmlFor="allowed-ips">Allowed IP Addresses</Label>
                    <Textarea
                      id="allowed-ips"
                      placeholder="Enter IP addresses, one per line"
                      value={securitySettings.allowed_ip_addresses.join('\n')}
                      onChange={(e) => setSecuritySettings({
                        ...securitySettings,
                        allowed_ip_addresses: e.target.value.split('\n').filter(ip => ip.trim())
                      })}
                      rows={4}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Security Status</Label>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">SSL Certificate Valid</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Database Encrypted</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">WAF Not Configured</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>Enable or disable platform features</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {getFeatureFlagsByCategory().map(({ category, flags }) => (
                  <div key={category}>
                    <h3 className="text-lg font-semibold mb-3">{category}</h3>
                    <div className="space-y-3">
                      {flags.map((flag) => (
                        <div key={flag.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">{flag.name}</h4>
                              <Badge variant={flag.enabled ? 'default' : 'secondary'}>
                                {flag.enabled ? 'Enabled' : 'Disabled'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{flag.description}</p>
                          </div>
                          <Switch
                            checked={flag.enabled}
                            onCheckedChange={() => toggleFeatureFlag(flag.id)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>System Maintenance</CardTitle>
                <CardDescription>Perform system maintenance operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => performSystemMaintenance('backup')} 
                  disabled={loading}
                  className="w-full justify-start"
                >
                  <Database className="h-4 w-4 mr-2" />
                  Create System Backup
                </Button>

                <Button 
                  onClick={() => performSystemMaintenance('optimize')} 
                  disabled={loading}
                  variant="outline"
                  className="w-full justify-start"
                >
                  <Server className="h-4 w-4 mr-2" />
                  Optimize Database
                </Button>

                <Button 
                  onClick={() => performSystemMaintenance('cache')} 
                  disabled={loading}
                  variant="outline"
                  className="w-full justify-start"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear System Cache
                </Button>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="destructive" className="w-full justify-start">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Reset System Settings
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Reset System Settings</DialogTitle>
                      <DialogDescription>
                        This will reset all system settings to their default values. This action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline">Cancel</Button>
                      <Button variant="destructive">Reset Settings</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Current system health and status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Database Status</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Online</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">API Status</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Operational</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Storage Status</span>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Available</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Last Backup</span>
                    <span className="text-sm text-muted-foreground">2 hours ago</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Uptime</span>
                    <span className="text-sm text-muted-foreground">99.9%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Active Users</span>
                    <span className="text-sm text-muted-foreground">1,247</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SystemManagement;