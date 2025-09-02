import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Factory, Package, TrendingUp, Users, ShoppingCart, DollarSign, Clock, AlertTriangle } from 'lucide-react';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/data/currencies';
import { formatPrice } from '@/utils/formatPrice';

const ManufacturerDashboard = () => {
  const { stats, loading } = useDashboardStats();
  const navigate = useNavigate();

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

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">In catalog</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">B2B Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">{stats.pendingOrders} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : formatPrice(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Total sales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Restock Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.restockRequests || 0}</div>
            <p className="text-xs text-muted-foreground">{stats.pendingRestockRequests || 0} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{loading ? '...' : stats.lowStockProducts}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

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
            <CardTitle>Distribution Network</CardTitle>
            <CardDescription>Manage your retail partnerships</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" variant="outline" onClick={() => navigate('/restock-requests')}>
              <Clock className="mr-2 h-4 w-4" />
              Restock Requests
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/analytics')}>
              <TrendingUp className="mr-2 h-4 w-4" />
              Analytics & Reports
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/settings')}>
              <Factory className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Manufacturing Activity</CardTitle>
          <CardDescription>Latest updates from your production line</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Premium Moisturizer Batch #234</p>
                  <p className="text-sm text-muted-foreground">Production completed - 500 units</p>
                </div>
              </div>
              <Badge variant="secondary">Completed</Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Factory className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="font-medium">Serum Manufacturing Line</p>
                  <p className="text-sm text-muted-foreground">Quality check in progress</p>
                </div>
              </div>
              <Badge variant="outline">In Progress</Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-green-500" />
                <div>
                  <p className="font-medium">New Retailer Partnership</p>
                  <p className="text-sm text-muted-foreground">Beauty Spot Store added to network</p>
                </div>
              </div>
              <Badge variant="secondary">New</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManufacturerDashboard;