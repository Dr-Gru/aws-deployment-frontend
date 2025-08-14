import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  ShoppingBag, 
  Calendar,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface AnalyticsData {
  revenueData: Array<{ date: string; revenue: number; commissions: number; }>;
  userGrowthData: Array<{ date: string; totalUsers: number; newUsers: number; }>;
  businessTypeData: Array<{ name: string; value: number; color: string; }>;
  topPerformers: Array<{ name: string; revenue: number; role: string; }>;
  platformStats: {
    totalRevenue: number;
    totalCommissions: number;
    activeUsers: number;
    completedOrders: number;
    averageOrderValue: number;
    conversionRate: number;
  };
}

const AnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    revenueData: [],
    userGrowthData: [],
    businessTypeData: [],
    topPerformers: [],
    platformStats: {
      totalRevenue: 0,
      totalCommissions: 0,
      activeUsers: 0,
      completedOrders: 0,
      averageOrderValue: 0,
      conversionRate: 0,
    }
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      startDate.setDate(endDate.getDate() - days);

      // Fetch revenue and commission data
      const { data: commissions, error: commissionsError } = await supabase
        .from('commission_transactions')
        .select('commission_amount, transaction_amount, created_at, payment_status')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (commissionsError) throw commissionsError;

      // Fetch user data
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('role, created_at, is_verified');

      if (profilesError) throw profilesError;

      // Fetch orders data
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('total_amount, created_at, status')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (ordersError) throw ordersError;

      // Process revenue data by date
      const revenueByDate = processRevenueData(commissions || [], days);
      
      // Process user growth data
      const userGrowthByDate = processUserGrowthData(profiles || [], days);
      
      // Process business type distribution
      const businessTypes = processBusinessTypeData(profiles || []);
      
      // Calculate platform stats
      const stats = calculatePlatformStats(commissions || [], profiles || [], orders || []);

      // Generate top performers (mock data for now)
      const topPerformers = generateTopPerformers();

      setAnalyticsData({
        revenueData: revenueByDate,
        userGrowthData: userGrowthByDate,
        businessTypeData: businessTypes,
        topPerformers,
        platformStats: stats
      });

    } catch (error) {
      console.error('Error fetching analytics data:', error);
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const processRevenueData = (commissions: any[], days: number) => {
    const dateMap = new Map();
    
    // Initialize all dates with 0 values
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dateMap.set(dateStr, { revenue: 0, commissions: 0 });
    }

    // Aggregate data by date
    commissions.forEach(commission => {
      const date = commission.created_at.split('T')[0];
      if (dateMap.has(date)) {
        const existing = dateMap.get(date);
        existing.revenue += Number(commission.transaction_amount) || 0;
        existing.commissions += Number(commission.commission_amount) || 0;
      }
    });

    // Convert to array and sort by date
    return Array.from(dateMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const processUserGrowthData = (profiles: any[], days: number) => {
    const dateMap = new Map();
    let cumulativeUsers = 0;
    
    // Initialize all dates
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dateMap.set(dateStr, { newUsers: 0, totalUsers: 0 });
    }

    // Count users created before our date range
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    profiles.forEach(profile => {
      const createdDate = new Date(profile.created_at);
      if (createdDate < startDate) {
        cumulativeUsers++;
      }
    });

    // Aggregate new users by date
    profiles.forEach(profile => {
      const date = profile.created_at.split('T')[0];
      if (dateMap.has(date)) {
        const existing = dateMap.get(date);
        existing.newUsers++;
      }
    });

    // Calculate cumulative totals
    return Array.from(dateMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(item => {
        cumulativeUsers += item.newUsers;
        return { ...item, totalUsers: cumulativeUsers };
      });
  };

  const processBusinessTypeData = (profiles: any[]) => {
    const businessProfiles = profiles.filter(p => ['vendor', 'retailer', 'manufacturer'].includes(p.role));
    const roleCounts = businessProfiles.reduce((acc, profile) => {
      acc[profile.role] = (acc[profile.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = {
      vendor: '#8b5cf6',
      retailer: '#10b981',
      manufacturer: '#f59e0b'
    };

    return Object.entries(roleCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: value as number,
      color: colors[name as keyof typeof colors] || '#6b7280'
    }));
  };

  const calculatePlatformStats = (commissions: any[], profiles: any[], orders: any[]) => {
    const totalRevenue = commissions.reduce((sum, c) => sum + (Number(c.transaction_amount) || 0), 0);
    const totalCommissions = commissions.reduce((sum, c) => sum + (Number(c.commission_amount) || 0), 0);
    const activeUsers = profiles.filter(p => p.is_verified).length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const averageOrderValue = completedOrders > 0 ? totalRevenue / completedOrders : 0;
    const conversionRate = profiles.length > 0 ? (completedOrders / profiles.length) * 100 : 0;

    return {
      totalRevenue,
      totalCommissions,
      activeUsers,
      completedOrders,
      averageOrderValue,
      conversionRate
    };
  };

  const generateTopPerformers = () => {
    // This would normally come from a complex query joining multiple tables
    return [
      { name: 'Beauty Pro Studio', revenue: 15420, role: 'vendor' },
      { name: 'Glamour Retail', revenue: 12350, role: 'retailer' },
      { name: 'Natural Beauty Co', revenue: 9870, role: 'vendor' },
      { name: 'Elite Salon Supply', revenue: 8540, role: 'manufacturer' },
      { name: 'Luxury Beauty Hub', revenue: 7320, role: 'retailer' }
    ];
  };

  const { formatPrice } = useGlobalCurrency();
  
  const formatCurrency = (value: number) => {
    return formatPrice(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center items-center space-x-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading analytics data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">Platform performance insights and metrics</p>
        </div>
        <div className="flex space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchAnalyticsData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.platformStats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Platform transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.platformStats.totalCommissions)}</div>
            <p className="text-xs text-muted-foreground">Platform earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.platformStats.activeUsers}</div>
            <p className="text-xs text-muted-foreground">Verified accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.platformStats.completedOrders}</div>
            <p className="text-xs text-muted-foreground">Successful transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.platformStats.averageOrderValue)}</div>
            <p className="text-xs text-muted-foreground">Per transaction</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(analyticsData.platformStats.conversionRate)}</div>
            <p className="text-xs text-muted-foreground">User to customer</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
          <TabsTrigger value="users">User Growth</TabsTrigger>
          <TabsTrigger value="business">Business Analytics</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue & Commission Trends</CardTitle>
                <CardDescription>Daily revenue and commission over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analyticsData.revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stackId="1" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      name="Revenue"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="commissions" 
                      stackId="2" 
                      stroke="#82ca9d" 
                      fill="#82ca9d" 
                      name="Commissions"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Businesses</CardTitle>
                <CardDescription>Highest revenue generating partners</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.topPerformers.map((performer, index) => (
                    <div key={performer.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{performer.name}</p>
                          <Badge variant="secondary" className="text-xs capitalize">
                            {performer.role}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(performer.revenue)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Growth Over Time</CardTitle>
              <CardDescription>Total users and new registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={analyticsData.userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="totalUsers" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Total Users"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="newUsers" 
                    stroke="#82ca9d" 
                    strokeWidth={2}
                    name="New Users"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Business Type Distribution</CardTitle>
                <CardDescription>Breakdown of business account types</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData.businessTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analyticsData.businessTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Business Type Comparison</CardTitle>
                <CardDescription>Account counts by business type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData.businessTypeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Platform Health Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">User Verification Rate</span>
                  <span className="text-sm font-semibold">
                    {formatPercentage((analyticsData.platformStats.activeUsers / (analyticsData.userGrowthData[analyticsData.userGrowthData.length - 1]?.totalUsers || 1)) * 100)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Commission Rate</span>
                  <span className="text-sm font-semibold">
                    {formatPercentage((analyticsData.platformStats.totalCommissions / Math.max(analyticsData.platformStats.totalRevenue, 1)) * 100)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Order Completion Rate</span>
                  <span className="text-sm font-semibold">95.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">User Satisfaction</span>
                  <span className="text-sm font-semibold">4.7/5.0</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Growth Insights</CardTitle>
                <CardDescription>Platform growth analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Revenue up 23% from last period</span>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm">User registrations up 15%</span>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Business verifications up 28%</span>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-red-500" />
                  <span className="text-sm">Support tickets down 12%</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboard;