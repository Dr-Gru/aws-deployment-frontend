import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { OnboardingStatusBadge } from '@/components/ui/onboarding-status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Shield, BarChart3, AlertTriangle, Settings, Eye, UserCheck, UserX, DollarSign } from 'lucide-react';
import CommissionSettings from '@/components/admin/CommissionSettings';
import UserManagement from '@/components/admin/UserManagement';
import BusinessVerification from '@/components/admin/BusinessVerification';
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard';
import SystemManagement from '@/components/admin/SystemManagement';
import RealtimeNotifications from '@/components/admin/RealtimeNotifications';
import { CMSDashboard } from '@/components/admin/CMSDashboard';
import { FlashSaleManager } from '@/components/admin/FlashSaleManager';
import { useAdminStats } from '@/hooks/useAdminStats';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

const AdminDashboard = () => {
  const { userProfile } = useAuth();
  const { stats, loading } = useAdminStats(); // Real-time admin statistics
  const { formatPrice } = useGlobalCurrency();

  const pendingVerifications = [
    { id: '1', business: 'Beauty Pro Studio', type: 'vendor', email: 'contact@beautypro.com', submitted: '2024-01-22' },
    { id: '2', business: 'Glamour Retail', type: 'retailer', email: 'info@glamourretail.com', submitted: '2024-01-21' },
    { id: '3', business: 'Natural Beauty Co', type: 'vendor', email: 'hello@naturalbeauty.com', submitted: '2024-01-20' },
  ];

  const systemAlerts = [
    { id: '1', type: 'security', message: 'Multiple failed login attempts detected', severity: 'high', time: '2 hours ago' },
    { id: '2', type: 'system', message: 'Database backup completed successfully', severity: 'info', time: '6 hours ago' },
    { id: '3', type: 'business', message: 'Monthly revenue target achieved', severity: 'success', time: '1 day ago' },
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'vendor': return 'default';
      case 'retailer': return 'secondary';
      default: return 'outline';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'success': return 'default';
      case 'info': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and management</p>
        </div>
        <Button>
          <Settings className="mr-2 h-4 w-4" />
          System Settings
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Active platform users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Vendors</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.activeVendors}</div>
            <p className="text-xs text-muted-foreground">Verified business vendors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Retailers</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.activeRetailers}</div>
            <p className="text-xs text-muted-foreground">Verified business retailers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : formatPrice(Number(stats.totalRevenue) || 0)}</div>
            <p className="text-xs text-muted-foreground">Commission earnings</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Pending Verifications */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Verifications</CardTitle>
            <CardDescription>Business accounts awaiting approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8">
                <div className="text-2xl font-bold text-orange-600">{loading ? '...' : stats.pendingVerifications}</div>
                <p className="text-sm text-muted-foreground">Businesses awaiting verification</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => {
                // Navigate to Business Verification tab
                const tabsElement = document.querySelector('[value="verification"]') as HTMLElement;
                if (tabsElement) {
                  tabsElement.click();
                }
              }}
            >
              Go to Verification Tab
            </Button>
          </CardContent>
        </Card>

        {/* System Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>System Alerts</CardTitle>
            <CardDescription>Important system notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {systemAlerts.map((alert) => (
                <div key={alert.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                  <AlertTriangle className="h-5 w-5 mt-0.5 text-muted-foreground" />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{alert.message}</p>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getSeverityColor(alert.severity)} className="text-xs">
                        {alert.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{alert.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View All Alerts
            </Button>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="commission">Revenue & Commission</TabsTrigger>
          <TabsTrigger value="verification">Business Verification</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="flash-sales">Flash Sales</TabsTrigger>
          <TabsTrigger value="system">System Management</TabsTrigger>
          <TabsTrigger value="notifications">Real-time Notifications</TabsTrigger>
          <TabsTrigger value="cms">Content Management</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Existing overview content stays the same */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Pending Verifications */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Verifications</CardTitle>
                <CardDescription>Business accounts awaiting approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingVerifications.map((business) => (
                    <div key={business.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{business.business}</p>
                        <p className="text-sm text-muted-foreground">{business.email}</p>
                        <div className="flex items-center space-x-2">
                          <Badge variant={getTypeColor(business.type)} className="capitalize">
                            {business.type}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{business.submitted}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <UserCheck className="h-3 w-3 text-green-600" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <UserX className="h-3 w-3 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-4">
                  View All Pending
                </Button>
              </CardContent>
            </Card>

            {/* System Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>System Alerts</CardTitle>
                <CardDescription>Important system notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {systemAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                      <AlertTriangle className="h-5 w-5 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <div className="flex items-center space-x-2">
                          <Badge variant={getSeverityColor(alert.severity)} className="text-xs">
                            {alert.severity}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{alert.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-4">
                  View All Alerts
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Admin Actions */}
          <Card>
            <CardHeader>
              <CardTitle>System Management</CardTitle>
              <CardDescription>Administrative tools and controls</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <Button variant="outline" className="h-20 flex-col">
                  <Users className="h-6 w-6 mb-2" />
                  User Management
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Shield className="h-6 w-6 mb-2" />
                  Security Settings
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <BarChart3 className="h-6 w-6 mb-2" />
                  Analytics & Reports
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commission" className="space-y-4">
          <CommissionSettings />
        </TabsContent>

        <TabsContent value="verification" className="space-y-4">
          <BusinessVerification />
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <UserManagement />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <AnalyticsDashboard />
        </TabsContent>

        <TabsContent value="flash-sales" className="space-y-4">
          <FlashSaleManager />
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <SystemManagement />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <RealtimeNotifications />
        </TabsContent>

        <TabsContent value="cms" className="space-y-4">
          <CMSDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;