import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useVendorDashboard } from "@/hooks/useVendorDashboard";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { VendorEarningsWidget } from "@/components/vendor/VendorEarningsWidget";
import { VendorNotificationCenter } from "@/components/vendor/VendorNotificationCenter";
import { VendorBookings } from "@/components/vendor/VendorBookings";
import { EnhancedFinancialDashboard } from "@/components/financial/EnhancedFinancialDashboard";
import { NotificationPreferencesManager } from "@/components/notifications/NotificationPreferencesManager";
import { CalendarDays, Clock, DollarSign, Star, Users, Calendar, BarChart3, MessageSquare, CheckCircle, X } from "lucide-react";
import { Link } from "react-router-dom";

const VendorDashboard = () => {
  const { userProfile } = useAuth();
  const { formatPrice } = useGlobalCurrency();
  const { 
    services, 
    bookings, 
    transactions, 
    earnings, 
    loading, 
    updateBookingStatus 
  } = useVendorDashboard();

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
          <VendorNotificationCenter />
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bookings">Service Bookings</TabsTrigger>
          <TabsTrigger value="financials">Financials</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="space-y-6">

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Available</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {formatPrice(earnings.netAvailable)}
              </div>
            )}
            <p className="text-xs text-muted-foreground">Ready for withdrawal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{bookings.length}</div>
            )}
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Services</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{services.filter(s => s.is_active).length}</div>
            )}
            <p className="text-xs text-muted-foreground">Services offered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Escrow</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-amber-600">
                {formatPrice(earnings.inEscrow)}
              </div>
            )}
            <p className="text-xs text-muted-foreground">Pending release</p>
          </CardContent>
        </Card>
      </div>

      {/* Earnings Widget */}
      <VendorEarningsWidget 
        earnings={earnings} 
        transactions={transactions} 
        loading={loading}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>Your latest appointment requests and bookings</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 border rounded-lg space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No bookings yet</p>
                <p className="text-sm">Your bookings will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.slice(0, 3).map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium">{booking.client_name}</p>
                      <p className="text-sm text-muted-foreground">{booking.service_name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(booking.appointment_date).toLocaleDateString()}
                        <Clock className="h-3 w-3" />
                        {new Date(booking.appointment_date).toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <Badge variant={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                      <p className="text-sm font-medium">{formatPrice(booking.total_amount)}</p>
                      {booking.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                          >
                            <CheckCircle className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                      {booking.status === 'confirmed' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateBookingStatus(booking.id, 'completed')}
                        >
                          Complete
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link to="/vendor/schedule">
                View All Bookings
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Your Services */}
        <Card>
          <CardHeader>
            <CardTitle>Your Services</CardTitle>
            <CardDescription>Manage your service offerings</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 border rounded-lg space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                ))}
              </div>
            ) : services.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No services yet</p>
                <Button asChild className="mt-2">
                  <Link to="/vendor/services">
                    Add Your First Service
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {services.slice(0, 3).map((service) => (
                  <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium">{service.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {service.duration_minutes} minutes
                      </p>
                      <Badge variant={service.is_active ? "default" : "secondary"}>
                        {service.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(service.price)}</p>
                      <p className="text-sm text-muted-foreground">Base price</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

        <TabsContent value="financials" className="mt-6">
          <EnhancedFinancialDashboard userRole="vendor" />
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <NotificationPreferencesManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VendorDashboard;