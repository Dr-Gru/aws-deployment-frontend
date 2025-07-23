
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, ShoppingCart, CreditCard, TrendingUp, AlertCircle, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const ManufacturerDashboard = () => {
  const { profile } = useAuth();

  const dashboardStats = [
    {
      title: 'Total Products',
      value: '245',
      change: '+12% from last month',
      icon: Package,
      color: 'text-blue-600',
    },
    {
      title: 'Pending Orders',
      value: '18',
      change: '6 urgent orders',
      icon: ShoppingCart,
      color: 'text-orange-600',
    },
    {
      title: 'Revenue',
      value: '$12,489',
      change: '+8.2% from last month',
      icon: TrendingUp,
      color: 'text-green-600',
    },
    {
      title: 'Commission Due',
      value: '$1,248',
      change: 'Due on 30th',
      icon: CreditCard,
      color: 'text-purple-600',
    },
  ];

  const recentOrders = [
    {
      id: 'ORD-001',
      retailer: 'Beauty Boutique',
      products: 'Moisturizer Set x50',
      value: '$2,500',
      status: 'pending',
      date: '2 hours ago',
    },
    {
      id: 'ORD-002',
      retailer: 'Glow Store',
      products: 'Serum Collection x30',
      value: '$1,800',
      status: 'processing',
      date: '5 hours ago',
    },
    {
      id: 'ORD-003',
      retailer: 'Skin Care Plus',
      products: 'Face Mask Bundle x100',
      value: '$3,200',
      status: 'shipped',
      date: '1 day ago',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600">Pending</Badge>;
      case 'processing':
        return <Badge variant="outline" className="text-blue-600">Processing</Badge>;
      case 'shipped':
        return <Badge variant="outline" className="text-green-600">Shipped</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manufacturer Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.business_name || profile?.full_name}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={profile?.is_verified ? 'default' : 'destructive'}>
            {profile?.is_verified ? 'Verified' : 'Pending Verification'}
          </Badge>
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-yellow-500" />
            <span className="text-sm font-medium">4.8</span>
          </div>
        </div>
      </div>

      {!profile?.is_verified && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-yellow-800">
              <AlertCircle className="h-5 w-5" />
              <span>Account Verification Required</span>
            </CardTitle>
            <CardDescription className="text-yellow-700">
              Your manufacturer account is pending verification. Please complete your profile and submit required documents.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="border-yellow-300 text-yellow-800 hover:bg-yellow-100">
              Complete Verification
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Your latest B2B orders from retailers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{order.id}</span>
                      {getStatusBadge(order.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{order.retailer}</p>
                    <p className="text-sm">{order.products}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{order.value}</p>
                    <p className="text-sm text-muted-foreground">{order.date}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link to="/manufacturer/orders">
                <Button variant="outline" className="w-full">
                  View All Orders
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your manufacturer account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link to="/manufacturer/products">
              <Button variant="outline" className="w-full justify-start">
                <Package className="mr-2 h-4 w-4" />
                Manage Products
              </Button>
            </Link>
            <Link to="/manufacturer/orders">
              <Button variant="outline" className="w-full justify-start">
                <ShoppingCart className="mr-2 h-4 w-4" />
                View Orders
              </Button>
            </Link>
            <Link to="/manufacturer/payments">
              <Button variant="outline" className="w-full justify-start">
                <CreditCard className="mr-2 h-4 w-4" />
                Payment Settings
              </Button>
            </Link>
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="mr-2 h-4 w-4" />
              Analytics
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ManufacturerDashboard;
