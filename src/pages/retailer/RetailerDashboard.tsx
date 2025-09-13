import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts } from "@/hooks/useProducts";
import { useUserDashboardStats } from "@/hooks/useUserDashboardStats";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { 
  ShoppingCart, 
  DollarSign, 
  Package, 
  Users, 
  TrendingUp, 
  Video, 
  BarChart3, 
  Store,
  Clock,
  Star,
  Truck,
  AlertTriangle,
  CheckCircle,
  Target,
  XCircle
} from "lucide-react";
import { useTopProducts } from "@/hooks/useTopProducts";
import { LiveShoppingManager } from "@/components/retailer/LiveShoppingManager";
import { LiveShoppingQuickStart } from "@/components/retailer/LiveShoppingQuickStart";



const RetailerDashboard = () => {
  const { userProfile, user } = useAuth();
  const { topProducts, loading: topProductsLoading, error: topProductsError } = useTopProducts(5);
  const { products, loading: productsLoading, fetchProducts } = useProducts();
  const { stats, loading: statsLoading } = useUserDashboardStats();
  const { formatPrice } = useGlobalCurrency();
  const navigate = useNavigate();

  console.log('stats', stats);


  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered": return "default";
      case "shipped": return "secondary";
      case "processing": return "outline";
      case "cancelled": return "destructive";
      default: return "secondary";
    }
  };

  const getStockColor = (stock: number) => {
    if (stock <= 10) return "destructive";
    if (stock <= 25) return "secondary";
    return "default";
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Retailer Dashboard</h1>
          <p className="text-muted-foreground mt-2">Manage your store, products, and grow your online business</p>
        </div>
        <div className="flex gap-3">
          <Badge variant="secondary" className="px-3 py-1">
            <Store className="w-4 h-4 mr-2" />
            Retailer
          </Badge>
        </div>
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
            <p className="text-xs text-muted-foreground">{formatPrice(stats.todayRevenue)} today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">{stats.pendingOrders} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">{stats.activeProducts} Available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">{stats.newCustomers} new this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Overview */}
      {/* <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : formatPrice(stats.averageOrderValue)}</div>
            <p className="text-xs text-muted-foreground">Per order</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alert</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{statsLoading ? '...' : stats.lowStockProducts}</div>
            <p className="text-xs text-muted-foreground">Need restocking</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Order Fulfillment</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : `${Math.round(stats.orderFulfillmentRate)}%`}</div>
            <p className="text-xs text-muted-foreground">Completion rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.customerSatisfactionScore}/5</div>
            <p className="text-xs text-muted-foreground">Average rating</p>
          </CardContent>
        </Card>
      </div> */}

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Store Management</CardTitle>
            <CardDescription>Quick access to key store functions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" variant="outline" onClick={() => navigate('/retailer/products')}>
              <Package className="mr-2 h-4 w-4" />
              Manage Products
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/retailer/orders')}>
              <ShoppingCart className="mr-2 h-4 w-4" />
              View Orders
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/retailer/payments')}>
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

export default RetailerDashboard;