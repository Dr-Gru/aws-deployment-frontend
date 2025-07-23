
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Package, Truck, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const ManufacturerOrders = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const orders = [
    {
      id: 'ORD-001',
      retailer: 'Beauty Boutique',
      retailerEmail: 'orders@beautyboutique.com',
      products: [
        { name: 'Hydrating Face Moisturizer', quantity: 50, price: 18.74 },
        { name: 'Vitamin C Serum', quantity: 30, price: 26.24 },
      ],
      total: 1624.20,
      status: 'pending',
      date: '2024-01-15',
      dueDate: '2024-01-20',
    },
    {
      id: 'ORD-002',
      retailer: 'Glow Store',
      retailerEmail: 'procurement@glowstore.com',
      products: [
        { name: 'Exfoliating Face Mask', quantity: 100, price: 14.99 },
        { name: 'Anti-Aging Night Cream', quantity: 25, price: 37.49 },
      ],
      total: 2436.25,
      status: 'processing',
      date: '2024-01-14',
      dueDate: '2024-01-19',
    },
    {
      id: 'ORD-003',
      retailer: 'Skin Care Plus',
      retailerEmail: 'orders@skincareplus.com',
      products: [
        { name: 'Hydrating Face Moisturizer', quantity: 75, price: 18.74 },
      ],
      total: 1405.50,
      status: 'shipped',
      date: '2024-01-13',
      dueDate: '2024-01-18',
    },
    {
      id: 'ORD-004',
      retailer: 'Natural Beauty Co',
      retailerEmail: 'supply@naturalbeauty.com',
      products: [
        { name: 'Vitamin C Serum', quantity: 60, price: 26.24 },
        { name: 'Exfoliating Face Mask', quantity: 40, price: 14.99 },
      ],
      total: 2174.00,
      status: 'delivered',
      date: '2024-01-12',
      dueDate: '2024-01-17',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
      case 'processing':
        return <Badge variant="outline" className="text-blue-600"><Package className="mr-1 h-3 w-3" />Processing</Badge>;
      case 'shipped':
        return <Badge variant="outline" className="text-purple-600"><Truck className="mr-1 h-3 w-3" />Shipped</Badge>;
      case 'delivered':
        return <Badge variant="default" className="text-green-800"><CheckCircle className="mr-1 h-3 w-3" />Delivered</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'processing':
        return <Package className="h-4 w-4 text-blue-600" />;
      case 'shipped':
        return <Truck className="h-4 w-4 text-purple-600" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const filteredOrders = orders.filter(order =>
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.retailer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const ordersByStatus = {
    pending: orders.filter(o => o.status === 'pending'),
    processing: orders.filter(o => o.status === 'processing'),
    shipped: orders.filter(o => o.status === 'shipped'),
    delivered: orders.filter(o => o.status === 'delivered'),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Order Management</h1>
          <p className="text-muted-foreground">
            Manage B2B orders from retailers and distributors
          </p>
        </div>
        <Button variant="outline">
          Export Orders
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ordersByStatus.pending.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ordersByStatus.processing.length}</div>
            <p className="text-xs text-muted-foreground">Currently processing</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shipped</CardTitle>
            <Truck className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ordersByStatus.shipped.length}</div>
            <p className="text-xs text-muted-foreground">In transit</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ordersByStatus.delivered.length}</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>
            View and manage your B2B orders from retail partners
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline">Filter</Button>
          </div>

          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card key={order.id} className="border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(order.status)}
                      <div>
                        <CardTitle className="text-lg">{order.id}</CardTitle>
                        <CardDescription>{order.retailer}</CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(order.status)}
                      <p className="text-sm text-muted-foreground mt-1">
                        Due: {order.dueDate}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {order.products.map((product, index) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <span>{product.name}</span>
                        <span>
                          {product.quantity} × ${product.price} = ${(product.quantity * product.price).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Order Date: {order.date}
                    </div>
                    <div className="text-lg font-bold">
                      Total: ${order.total.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-4">
                    {order.status === 'pending' && (
                      <Button size="sm">Accept Order</Button>
                    )}
                    {order.status === 'processing' && (
                      <Button size="sm">Mark as Shipped</Button>
                    )}
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManufacturerOrders;
