import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Factory, Package, TrendingUp, Users, ShoppingCart, DollarSign, Clock, AlertTriangle, CheckCircle, XCircle, BarChart3, Target, Star } from 'lucide-react';
import { useManufacturerStats } from '@/hooks/useManufacturerStats';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/data/currencies';
import { formatPrice } from '@/utils/formatPrice';

const ManufacturerDashboard = () => {
  const { stats, loading } = useManufacturerStats();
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

      {/* Primary Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">{stats.activeProducts} active</p>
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
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : formatPrice(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">{formatPrice(stats.monthlyRevenue)} this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Retailer Partners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalRetailers}</div>
            <p className="text-xs text-muted-foreground">{stats.activeRetailers} active</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
      </div>

      {/* Retailer Partnerships & Pending Requests */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Retailer Partnerships</CardTitle>
            <CardDescription>Manage your distribution network</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">Total Retailers</span>
                </div>
                <Badge variant="secondary">{stats.totalRetailers}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium">Active Partners</span>
                </div>
                <Badge variant="default">{stats.activeRetailers}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  <span className="text-sm font-medium">Pending Requests</span>
                </div>
                <Badge variant="outline">{stats.pendingRetailerRequests}</Badge>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/manufacturer/retailers')}>
              <Users className="mr-2 h-4 w-4" />
              Manage Retailers
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory Alerts</CardTitle>
            <CardDescription>Stock levels requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <span className="text-sm font-medium">Low Stock Items</span>
                </div>
                <Badge variant="destructive">{stats.lowStockProducts}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span className="text-sm font-medium">Out of Stock</span>
                </div>
                <Badge variant="destructive">{stats.outOfStockProducts}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  <span className="text-sm font-medium">Restock Requests</span>
                </div>
                <Badge variant="outline">{stats.pendingRestockRequests}</Badge>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/restock-requests')}>
              <Package className="mr-2 h-4 w-4" />
              Manage Inventory
            </Button>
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

      {/* Recent Activity & Performance Metrics */}
      <div className="grid gap-6 md:grid-cols-2">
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

        <Card>
          <CardHeader>
            <CardTitle>Performance Overview</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium">Order Fulfillment Rate</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{Math.round(stats.orderFulfillmentRate)}%</div>
                  <div className="text-xs text-muted-foreground">Completion rate</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium">Average Order Value</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{formatPrice(stats.averageOrderValue)}</div>
                  <div className="text-xs text-muted-foreground">Per order</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Monthly Revenue</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{formatPrice(stats.monthlyRevenue)}</div>
                  <div className="text-xs text-muted-foreground">This month</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                  <span className="text-sm font-medium">Customer Satisfaction</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">4.8/5</div>
                  <div className="text-xs text-muted-foreground">Average rating</div>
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