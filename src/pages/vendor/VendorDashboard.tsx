import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useVendorDashboard } from "@/hooks/useVendorDashboard";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useNavigate } from "react-router-dom";
import { 
  CalendarDays, 
  Clock, 
  DollarSign, 
  Star, 
  Users, 
  Calendar, 
  BarChart3, 
  MessageSquare, 
  CheckCircle, 
  X,
  Target,
  TrendingUp,
  AlertTriangle,
  Package,
  ShoppingCart
} from "lucide-react";
import { useUserDashboardStats } from "@/hooks/useUserDashboardStats";

const VendorDashboard = () => {
  const { userProfile } = useAuth();
  const { formatPrice } = useGlobalCurrency();
  const navigate = useNavigate();
  const { stats, loading } = useUserDashboardStats();
  console.log('stats', stats);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "default";
      case "pending": return "secondary";
      case "completed": return "outline";
      case "cancelled": return "destructive";
      default: return "secondary";
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Vendor Dashboard</h1>
          <p className="text-muted-foreground mt-2">Manage your services, appointments, and grow your business</p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          <Users className="w-4 h-4 mr-2" />
          Vendor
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
              {loading ? '...' : formatPrice(stats.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">{formatPrice(stats.todayRevenue)} today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">All Appointments</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">{stats.pendingOrders} pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">All Services</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : stats.totalServices}</div>
            <p className="text-xs text-muted-foreground">{stats.activeServices} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {loading ? '...' : stats.totalCustomers}
            </div>
            <p className="text-xs text-muted-foreground">{stats.newCustomers} new this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Overview */}
      {/* <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Bookings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {loading ? '...' : bookings.filter(b => b.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Bookings</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {loading ? '...' : bookings.filter(b => b.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">Successfully completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : formatPrice(earnings.totalEarnings)}
            </div>
            <p className="text-xs text-muted-foreground">All time earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Booking Value</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : formatPrice(bookings.length > 0 ? earnings.totalEarnings / bookings.length : 0)}
            </div>
            <p className="text-xs text-muted-foreground">Per booking</p>
          </CardContent>
        </Card>
      </div> */}

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Service Management</CardTitle>
            <CardDescription>Manage your service offerings and schedule</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" variant="outline" onClick={() => navigate('/vendor/services')}>
              <Users className="mr-2 h-4 w-4" />
              Manage Services
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/vendor/schedule')}>
              <Calendar className="mr-2 h-4 w-4" />
              View Schedule
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/vendor/payments')}>
              <DollarSign className="mr-2 h-4 w-4" />
              Payment Management
            </Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/vendor/staff')}>
              <Users className="mr-2 h-4 w-4" />
              Staff Management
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
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium">Appointment Closure Rate</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">
                    {loading ? '...' : stats.monthServicesCompletedRate}%
                  </div>
                  <div className="text-xs text-muted-foreground">Completion rate</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Services This Month</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{loading ? '...' : formatPrice(stats.monthServices)}</div>
                  <div className="text-xs text-muted-foreground">This month</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Revenue This Month</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{loading ? '...' : formatPrice(stats.monthRevenue)}</div>
                  <div className="text-xs text-muted-foreground">This month</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium">Revenue This week</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{loading ? '...' : formatPrice(stats.weekRevenue)}</div>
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

export default VendorDashboard;