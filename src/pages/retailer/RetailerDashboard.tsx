import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts } from "@/hooks/useProducts";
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

const RetailerDashboard = () => {
  const { userProfile, user } = useAuth();
  const { products, loading, fetchProducts } = useProducts();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchProducts(user.id);
    }
  }, [user, fetchProducts]);

  // Calculate dynamic metrics from actual products
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.is_active && p.stock_quantity > 0).length;
  const lowStockItems = products.filter(p => p.stock_quantity < 10 && p.stock_quantity > 0).length;
  const outOfStockItems = products.filter(p => p.stock_quantity === 0).length;

  // Mock data for sales (will be replaced with real data later)
  const storeData = {
    todaySales: 1245.50,
    totalOrders: 23,
    avgOrderValue: 54.15,
    totalProducts,
    lowStockItems,
  };

  const recentOrders = [
    {
      id: "ORD-001",
      customerName: "Alice Brown",
      items: ["Moisturizer", "Serum"],
      total: 89.99,
      status: "shipped",
      date: "2024-01-15",
    },
    {
      id: "ORD-002",
      customerName: "John Smith", 
      items: ["Shampoo", "Conditioner"],
      total: 45.50,
      status: "processing",
      date: "2024-01-15",
    },
    {
      id: "ORD-003",
      customerName: "Maria Garcia",
      items: ["Foundation", "Lipstick"],
      total: 125.00,
      status: "delivered",
      date: "2024-01-14",
    },
  ];

  const topProducts = [
    {
      id: "1",
      name: "Hydrating Face Serum",
      sales: 156,
      revenue: 3120.00,
      stock: 45,
    },
    {
      id: "2",
      name: "Organic Shampoo",
      sales: 89,
      revenue: 1780.00,
      stock: 12, // Low stock
    },
    {
      id: "3",
      name: "Matte Lipstick Set",
      sales: 67,
      revenue: 2010.00,
      stock: 78,
    },
  ];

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
              ${storeData.todaySales.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">+12% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeData.totalOrders}</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${storeData.avgOrderValue}</div>
            <p className="text-xs text-muted-foreground">+5% this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeData.totalProducts}</div>
            <p className="text-xs text-muted-foreground">Active listings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <Package className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{storeData.lowStockItems}</div>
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
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.items.join(", ")}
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
                    <p className="text-sm font-medium">${order.total}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View All Orders
            </Button>
          </CardContent>
        </Card>

        {/* Top Performing Products */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Products</CardTitle>
            <CardDescription>Your best-selling products this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.sales} sales
                    </p>
                    <Badge variant={getStockColor(product.stock)} className="text-xs">
                      {product.stock} in stock
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${product.revenue.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/products')}>
              Manage Inventory
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Store Management</CardTitle>
          <CardDescription>Quick access to key store functions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Button variant="outline" className="h-16 flex-col" onClick={() => navigate('/pos')}>
              <Store className="h-5 w-5 mb-2" />
              POS System
            </Button>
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RetailerDashboard;