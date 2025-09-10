import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Factory, Package, TrendingUp, Users, ShoppingCart, DollarSign, Clock, AlertTriangle, CheckCircle, XCircle, BarChart3, Target, Star } from 'lucide-react';
import { useUserDashboardStats } from '@/hooks/useUserDashboardStats';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/data/currencies';
import { formatPrice } from '@/utils/formatPrice';

const ManufacturerDashboard = () => {
  const { stats, loading: statsLoading } = useUserDashboardStats();
  const navigate = useNavigate();
  console.log('stats', stats);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Manufacturer Dashboard</h1>
          <p className="text-muted-foreground mt-2">Manage your production and distribution</p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          <Factory className="w-4 h-4 mr-2" />
          Manufacturer
        </Badge>
      </div>

      {/* Primary Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '...' : formatPrice(stats.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">{statsLoading ? '...' : formatPrice(stats.todayRevenue)} today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">{statsLoading ? '...' : stats.pendingOrders} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">{statsLoading ? '...' : stats.activeProducts} Available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">{statsLoading ? '...' : stats.newCustomers} new this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Overview */}
      {/* <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Restock Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.restockRequests}</div>
            <p className="text-xs text-muted-foreground">{stats.pendingRestockRequests} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alert</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{loading ? '...' : stats.lowStockProducts}</div>
            <p className="text-xs text-muted-foreground">{stats.outOfStockProducts} out of stock</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Order Fulfillment</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : `${Math.round(stats.orderFulfillmentRate)}%`}</div>
            <p className="text-xs text-muted-foreground">Completion rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : formatPrice(stats.averageOrderValue)}</div>
            <p className="text-xs text-muted-foreground">Per order</p>
          </CardContent>
        </Card>
      </div> */}

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Production Management</CardTitle>
            <CardDescription>Manage your manufacturing processes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" variant="outline" onClick={() => navigate('/manufacturer/products')}>
              <Package className="mr-2 h-4 w-4" />
              Manage Products
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/manufacturer/orders')}>
              <ShoppingCart className="mr-2 h-4 w-4" />
              B2B Orders
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/manufacturer/payments')}>
              <DollarSign className="mr-2 h-4 w-4" />
              Payment Management
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Performance Overview</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium">Order Fulfillment Rate</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{Math.round(stats.orderFulfillmentRate)}%</div>
                  <div className="text-xs text-muted-foreground">Completion rate</div>
                </div>
              </div> */}
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Sales This Month</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{statsLoading ? '...' : stats.monthSales}</div>
                  <div className="text-xs text-muted-foreground">This month</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Monthly Revenue</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{statsLoading ? '...' : formatPrice(stats.monthRevenue)}</div>
                  <div className="text-xs text-muted-foreground">This month</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Revenue This week</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{statsLoading ? '...' : formatPrice(stats.weekRevenue)}</div>
                  <div className="text-xs text-muted-foreground">This week</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ManufacturerDashboard;