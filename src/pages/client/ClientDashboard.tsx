import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { OrderHistory } from '@/components/client/OrderHistory';
import { ServiceBookings } from '@/components/client/ServiceBookings';
import { ReviewsManagement } from '@/components/client/ReviewsManagement';
import { WishlistManagement } from '@/components/client/WishlistManagement';
import { OrderTrackingWidget } from '@/components/orders/OrderTrackingWidget';
import { ProfileSettings } from '@/components/client/ProfileSettings';
import TicketSubmission from '@/components/client/TicketSubmission';
import { ShoppingBag, Calendar, MessageSquare, Heart, User, HelpCircle, Package } from 'lucide-react';

const ClientDashboard = () => {
  const { userProfile } = useAuth();

  return (
    <RoleGuard allowedRoles={['client']}>
      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Welcome back, {userProfile?.full_name || 'Client'}!</h1>
          <p className="text-muted-foreground">Manage your orders, bookings, and profile settings</p>
        </div>

        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Bookings</span>
            </TabsTrigger>
            <TabsTrigger value="reviews" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Reviews</span>
            </TabsTrigger>
            <TabsTrigger value="support" className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Support</span>
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Wishlist</span>
            </TabsTrigger>
            <TabsTrigger value="tracking" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Tracking</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            <OrderHistory />
          </TabsContent>

          <TabsContent value="bookings" className="mt-6">
            <ServiceBookings />
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <ReviewsManagement />
          </TabsContent>

          <TabsContent value="support" className="mt-6">
            <TicketSubmission />
          </TabsContent>

          <TabsContent value="wishlist" className="mt-6">
            <WishlistManagement />
          </TabsContent>

          <TabsContent value="tracking" className="mt-6">
            <OrderTrackingWidget />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <ProfileSettings />
          </TabsContent>
        </Tabs>
      </div>
    </RoleGuard>
  );
};

export default ClientDashboard;