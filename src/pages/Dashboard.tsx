import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, ShoppingBag, Store, Settings } from 'lucide-react';

const Dashboard = () => {
  const { profile } = useAuth();

  const getDashboardContent = () => {
    switch (profile?.role) {
      case 'admin':
        return {
          title: 'Admin Dashboard',
          description: 'Manage the entire platform',
          cards: [
            { title: 'Total Users', icon: Users, value: '1,234', description: 'Active users' },
            { title: 'Total Orders', icon: ShoppingBag, value: '567', description: 'This month' },
            { title: 'Active Vendors', icon: Store, value: '89', description: 'Verified vendors' },
            { title: 'System Health', icon: Settings, value: '99.9%', description: 'Uptime' },
          ]
        };
      case 'vendor':
        return {
          title: 'Vendor Dashboard',
          description: 'Manage your services and bookings',
          cards: [
            { title: 'Active Services', icon: Store, value: '12', description: 'Services offered' },
            { title: 'This Month Bookings', icon: ShoppingBag, value: '45', description: 'New bookings' },
            { title: 'Total Clients', icon: Users, value: '89', description: 'Happy clients' },
            { title: 'Revenue', icon: Settings, value: '$2,340', description: 'This month' },
          ]
        };
      case 'retailer':
        return {
          title: 'Retailer Dashboard',
          description: 'Manage your products and sales',
          cards: [
            { title: 'Products Listed', icon: Store, value: '156', description: 'Active products' },
            { title: 'Orders', icon: ShoppingBag, value: '78', description: 'This month' },
            { title: 'Customers', icon: Users, value: '234', description: 'Total customers' },
            { title: 'Sales', icon: Settings, value: '$5,670', description: 'This month' },
          ]
        };
      default:
        return {
          title: 'Client Dashboard',
          description: 'Book services and shop products',
          cards: [
            { title: 'Upcoming Bookings', icon: ShoppingBag, value: '3', description: 'Next 7 days' },
            { title: 'Favorite Vendors', icon: Store, value: '8', description: 'Saved vendors' },
            { title: 'Order History', icon: Users, value: '24', description: 'Total orders' },
            { title: 'Loyalty Points', icon: Settings, value: '1,250', description: 'Available points' },
          ]
        };
    }
  };

  const dashboardData = getDashboardContent();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{dashboardData.title}</h1>
          <p className="text-muted-foreground">{dashboardData.description}</p>
        </div>
        <Badge variant="outline" className="capitalize">
          {profile?.role}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dashboardData.cards.map((card, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Role-specific quick actions will be available here based on your account type.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your recent platform activity will be displayed here.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;