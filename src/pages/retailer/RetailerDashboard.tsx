import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts } from "@/hooks/useProducts";
import { useDashboardStats } from "@/hooks/useDashboardStats";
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
  Truck
} from "lucide-react";
import { useOrders } from "@/hooks/useOrders";
import { useTopProducts } from "@/hooks/useTopProducts";
import { LiveShoppingManager } from "@/components/retailer/LiveShoppingManager";
import { LiveShoppingQuickStart } from "@/components/retailer/LiveShoppingQuickStart";



const RetailerDashboard = () => {
  const { userProfile, user } = useAuth();
  const { topProducts, loading: topProductsLoading, error: topProductsError } = useTopProducts(5);
  const { products, loading: productsLoading, fetchProducts } = useProducts();
  const { stats, loading: statsLoading } = useDashboardStats();
  const { formatPrice } = useGlobalCurrency();
  const navigate = useNavigate();

  // useEffect(() => {
  //   if (user) {
  //     fetchProducts(user.id);
  //   }
  // }, [user, fetchProducts]);

  const { orders, loading: ordersLoading, fetchOrders } = useOrders();

  useEffect(() => {
  fetchOrders();
  if (user) fetchProducts(user.id);
  }, [user, fetchOrders, fetchProducts]);


const recentOrders = orders.slice(0, 5); // get last 5 orders

// Map recent orders
const recentOrdersMapped = orders.slice(0, 5).map(order => ({
  id: order.id,
  customerName: order.customer_email || 'Unknown', // fallback
  items: order.order_items?.map(item => item.product?.name || "") || [],
  total: order.total_amount,
  status: order.status,
  date: order.created_at.slice(0, 10), 
}));

// Map top products
// const topProductsMapped = products
//   .sort((a, b) => (b.sales || 0) - (a.sales || 0)) // top-selling first
//   .slice(0, 5)
//   .map(product => ({
//     id: product.id,
//     name: product.name,
//     sales: product.sales || 0,
//     revenue: product.revenue || ((product.sales || 0) * (product.price || 0)), 
//     stock: product.stock || 0,
//   }));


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
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {userProfile?.full_name || 'Retailer'}!</h1>
          <p className="text-muted-foreground mt-2">Manage your store, products, and grow your online business.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate('/live-shopping')}>
            <Video className="h-4 w-4 mr-2" />
            Start Live Session
          </Button>
          <Button onClick={() => navigate('/products')}>
            <Package className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '...' : formatPrice(stats.todayRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">Today's sales</p>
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
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : formatPrice(stats.totalOrders > 0 ? (stats.totalRevenue / stats.totalOrders) : 0)}</div>
            <p className="text-xs text-muted-foreground">Average order value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">Active listings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <Package className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{statsLoading ? '...' : stats.lowStockProducts}</div>
            <p className="text-xs text-muted-foreground">Need restocking</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest customer orders and their status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrdersMapped.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.items.filter(Boolean).join(", ")}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {order.date}
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <Badge variant={getStatusColor(order.status)}>
                      {order.status}
                    </Badge>
                    <p className="text-sm font-medium">{formatPrice(order.total)}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/orders')}>
              View All Orders
            </Button>
          </CardContent>
        </Card>

        {/* Top Performing Products */}
        <Card>
  <CardHeader>
    <CardTitle>Top Performing Products</CardTitle>
    <CardDescription>Best sellers by revenue and sales</CardDescription>
  </CardHeader>
  <CardContent>
    {topProductsLoading && <p>Loading top products...</p>}
    {topProductsError && <p className="text-red-500">{topProductsError}</p>}

    <div className="space-y-4">
      {(topProducts ?? []).map((product) => (
        <div
          key={product.id}
          className="flex items-center justify-between p-4 border rounded-lg"
        >
          <div className="space-y-1">
            <p className="font-medium">{product.name}</p>
            <p className="text-sm text-muted-foreground">
              {product.salesCount ?? 0} sales
            </p>
            <Badge
              variant={getStockColor(product.stock_quantity ?? 0)}
              className="text-xs"
            >
              {product.stock_quantity ?? 0} in stock
            </Badge>
          </div>
          <div className="text-right">
            <p className="font-medium">
              {formatPrice(Number(product.revenue) || 0)}
            </p>
            <p className="text-sm text-muted-foreground">Revenue</p>
          </div>
        </div>
      ))}
    </div>

    <Button
      variant="outline"
      className="w-full mt-4"
      onClick={() => navigate("/products")}
    >
      Manage Inventory
    </Button>
  </CardContent>
</Card>

      </div>

      {/* Live Shopping Quick Start */}
      <LiveShoppingQuickStart />

      {/* Live Shopping Management Section */}
      <LiveShoppingManager />

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Store Management</CardTitle>
          <CardDescription>Quick access to key store functions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <Button variant="outline" className="h-16 flex-col" onClick={() => navigate('/live-shopping')}>
              <Video className="h-5 w-5 mb-2" />
              Live Shopping
            </Button>
            <Button variant="outline" className="h-16 flex-col" onClick={() => navigate('/b2b-orders')}>
              <Truck className="h-5 w-5 mb-2" />
              B2B Orders
            </Button>
            <Button variant="outline" className="h-16 flex-col" onClick={() => navigate('/analytics')}>
              <BarChart3 className="h-5 w-5 mb-2" />
              Sales Reports
            </Button>
            <Button variant="outline" className="h-16 flex-col" onClick={() => navigate('/products')}>
              <Package className="h-5 w-5 mb-2" />
              Inventory Management
            </Button>
            <Button variant="outline" className="h-16 flex-col" onClick={() => navigate('/retailer/payments')}>
              <DollarSign className="h-5 w-5 mb-2" />
              Payment Management
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RetailerDashboard;