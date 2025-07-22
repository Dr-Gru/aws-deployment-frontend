import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Store, BarChart3, ShoppingCart, Calendar, Plus, MapPin, Clock } from 'lucide-react';

const RetailerDashboard = () => {
  const { profile } = useAuth();

  const storeData = {
    dailySales: '$2,847.65',
    todayVisitors: 47,
    avgOrderValue: '$68.50',
    appointmentsToday: 8,
  };

  const todayAppointments = [
    { id: '1', customer: 'Alice Thompson', service: 'Hair Styling', time: '10:00 AM', status: 'confirmed' },
    { id: '2', customer: 'Maria Garcia', service: 'Facial Treatment', time: '11:30 AM', status: 'in-progress' },
    { id: '3', customer: 'Jennifer Lee', service: 'Manicure & Pedicure', time: '2:00 PM', status: 'confirmed' },
    { id: '4', customer: 'Rachel Brown', service: 'Makeup Session', time: '4:30 PM', status: 'pending' },
  ];

  const recentSales = [
    { id: '1', customer: 'Walk-in Customer', items: 'Shampoo, Conditioner', amount: '$45.98', time: '2 hours ago' },
    { id: '2', customer: 'Sarah Wilson', items: 'Lipstick Set', amount: '$67.50', time: '3 hours ago' },
    { id: '3', customer: 'Emma Johnson', items: 'Skincare Bundle', amount: '$125.75', time: '4 hours ago' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'in-progress': return 'secondary';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Retail Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {profile?.business_name || profile?.full_name}</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Calendar className="mr-2 h-4 w-4" />
            New Appointment
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Quick Sale
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <Store className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeData.dailySales}</div>
            <p className="text-xs text-muted-foreground">+12% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Store Visitors</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeData.todayVisitors}</div>
            <p className="text-xs text-muted-foreground">Today's foot traffic</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeData.avgOrderValue}</div>
            <p className="text-xs text-muted-foreground">+5% this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{storeData.appointmentsToday}</div>
            <p className="text-xs text-muted-foreground">Scheduled today</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Today's Appointments */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Appointments</CardTitle>
            <CardDescription>Scheduled services for today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{appointment.customer}</p>
                    <p className="text-sm text-muted-foreground">{appointment.service}</p>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="mr-1 h-3 w-3" />
                      {appointment.time}
                    </div>
                  </div>
                  <Badge variant={getStatusColor(appointment.status)} className="capitalize">
                    {appointment.status}
                  </Badge>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View Full Schedule
            </Button>
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>Latest transactions in your store</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{sale.customer}</p>
                    <p className="text-sm text-muted-foreground">{sale.items}</p>
                    <p className="text-sm text-muted-foreground">{sale.time}</p>
                  </div>
                  <p className="font-semibold">{sale.amount}</p>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View All Sales
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Store Management</CardTitle>
          <CardDescription>Quick access to important store functions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <Button variant="outline" className="h-20 flex-col">
              <ShoppingCart className="h-6 w-6 mb-2" />
              POS System
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Calendar className="h-6 w-6 mb-2" />
              Booking System
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <BarChart3 className="h-6 w-6 mb-2" />
              Sales Reports
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Store className="h-6 w-6 mb-2" />
              Inventory
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RetailerDashboard;