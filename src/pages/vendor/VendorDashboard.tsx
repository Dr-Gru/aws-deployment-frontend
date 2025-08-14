import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { CalendarDays, Clock, DollarSign, Star, Users, Calendar, BarChart3, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { VendorBookings } from "@/components/vendor/VendorBookings";

const VendorDashboard = () => {
  const { userProfile } = useAuth();

  // Mock data for vendor services dashboard
  const serviceData = {
    totalRevenue: 5420.00,
    totalAppointments: 48,
    activeServices: 12,
    avgRating: 4.8,
  };

  const recentAppointments = [
    {
      id: "1",
      clientName: "Sarah Johnson",
      service: "Hair Cut & Style",
      date: "2024-01-15",
      time: "10:00 AM",
      status: "confirmed",
      amount: 65.00,
    },
    {
      id: "2", 
      clientName: "Michael Chen",
      service: "Beard Trim",
      date: "2024-01-15",
      time: "2:30 PM",
      status: "pending",
      amount: 25.00,
    },
    {
      id: "3",
      clientName: "Emma Davis",
      service: "Color Treatment",
      date: "2024-01-16",
      time: "9:00 AM", 
      status: "confirmed",
      amount: 120.00,
    },
  ];

  const topServices = [
    {
      id: "1",
      name: "Hair Cut & Style",
      bookings: 156,
      revenue: 10140.00,
      rating: 4.9,
    },
    {
      id: "2",
      name: "Color Treatment",
      bookings: 89,
      revenue: 10680.00,
      rating: 4.8,
    },
    {
      id: "3",
      name: "Beard Trim",
      bookings: 203,
      revenue: 5075.00,
      rating: 4.7,
    },
  ];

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
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {userProfile?.full_name || 'Vendor'}!</h1>
          <p className="text-muted-foreground mt-2">Manage your services, appointments, and grow your business.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link to="/vendor/schedule">
              <Calendar className="h-4 w-4 mr-2" />
              View Calendar
            </Link>
          </Button>
          <Button asChild>
            <Link to="/vendor/services">
              <CalendarDays className="h-4 w-4 mr-2" />
              Manage Services
            </Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bookings">Service Bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="space-y-6">

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${serviceData.totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{serviceData.totalAppointments}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Services</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{serviceData.activeServices}</div>
            <p className="text-xs text-muted-foreground">Services offered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{serviceData.avgRating}</div>
            <p className="text-xs text-muted-foreground">Customer satisfaction</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Appointments</CardTitle>
            <CardDescription>Your upcoming and recent bookings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{appointment.clientName}</p>
                    <p className="text-sm text-muted-foreground">{appointment.service}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {appointment.date}
                      <Clock className="h-3 w-3" />
                      {appointment.time}
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <Badge variant={getStatusColor(appointment.status)}>
                      {appointment.status}
                    </Badge>
                    <p className="text-sm font-medium">${appointment.amount}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link to="/vendor/schedule">
                View All Appointments
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Top Performing Services */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Services</CardTitle>
            <CardDescription>Your most popular services this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topServices.map((service) => (
                <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{service.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {service.bookings} bookings • {service.rating} ⭐
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${service.revenue.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link to="/vendor/services">
                Manage Services
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your business efficiently</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-16 flex-col" asChild>
              <Link to="/vendor/services">
                <Users className="h-5 w-5 mb-2" />
                Manage Services
              </Link>
            </Button>
            <Button variant="outline" className="h-16 flex-col" asChild>
              <Link to="/vendor/schedule">
                <CalendarDays className="h-5 w-5 mb-2" />
                Schedule Management
              </Link>
            </Button>
            <Button variant="outline" className="h-16 flex-col">
              <BarChart3 className="h-5 w-5 mb-2" />
              Analytics & Reports
            </Button>
            <Button variant="outline" className="h-16 flex-col">
              <MessageSquare className="h-5 w-5 mb-2" />
              Customer Reviews
            </Button>
          </div>
        </CardContent>
      </Card>
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="mt-6">
          <VendorBookings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VendorDashboard;