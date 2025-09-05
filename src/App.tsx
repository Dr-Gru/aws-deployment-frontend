
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/hooks/useCart";
import { CurrencyProvider } from "@/hooks/useCurrency";

import { MainHeader } from "@/components/layout/MainHeader";
import { MainNavigation } from "@/components/layout/MainNavigation";
import { Navigation } from "@/components/layout/Navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OnboardingGuard } from "@/components/auth/OnboardingGuard";
import { useAuth } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/client/Browse";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import Products from "./pages/vendor/Products";

import B2BOrders from "./pages/retailer/B2BOrders";
import RetailerOrders from "./pages/retailer/RetailerOrders";
import RetailerPayments from "./pages/retailer/RetailerPayments";
import ManufacturerProducts from "./pages/manufacturer/ManufacturerProducts";
import ManufacturerOrders from "./pages/manufacturer/ManufacturerOrders";
import ManufacturerPayments from "./pages/manufacturer/ManufacturerPayments";
import NotFound from "./pages/NotFound";
import Services from "./pages/Services";
import Category from "./pages/Category";
import Appointments from "./pages/Appointments";
import Staff from "./pages/Staff";
import Search from "./pages/Search";
import LiveShopping from "./pages/LiveShopping";
import VendorServices from "./pages/vendor/VendorServices";
import VendorSchedule from "./pages/vendor/VendorSchedule";
import PaymentSuccess from "./pages/PaymentSuccess";
import ProductDetails from "./pages/ProductDetails";
import ServiceDetails from "./pages/ServiceDetails";
import { CartPage } from "@/components/cart/CartPage";
import { CheckoutFlowTest } from '@/components/checkout/CheckoutFlowTest';
import { DynamicPage } from './pages/DynamicPage';
import { DynamicCategory } from './pages/DynamicCategory';
import { Footer } from "@/components/layout/Footer";

const queryClient = new QueryClient();

const PublicLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <MainHeader />
      <MainNavigation />
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
      <Footer />
    </div>
  );
};

const AuthenticatedLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};

const AppContent = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <OnboardingGuard>
        <Routes>
                {/* Homepage with custom layout */}
                <Route path="/" element={<Index />} />
                
                {/* Public Routes - Non-authenticated users get MainHeader/MainNavigation */}
                <Route path="/auth" element={
                  user ? (
                    <AuthenticatedLayout>
                      <Auth />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <Auth />
                    </PublicLayout>
                  )
                } />
                <Route path="/onboarding" element={
                  <AuthenticatedLayout>
                    <Onboarding />
                  </AuthenticatedLayout>
                } />
                
                <Route path="/shop" element={
                  user ? (
                    <AuthenticatedLayout>
                      <Shop />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <Shop />
                    </PublicLayout>
                  )
                } />
                <Route path="/search" element={
                  user ? (
                    <AuthenticatedLayout>
                      <Search />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <Search />
                    </PublicLayout>
                  )
                } />
                <Route path="/live-shopping" element={
                  user ? (
                    <AuthenticatedLayout>
                      <LiveShopping />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <LiveShopping />
                    </PublicLayout>
                  )
                } />
                <Route path="/services" element={
                  user ? (
                    <AuthenticatedLayout>
                      <Services />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <Services />
                    </PublicLayout>
                  )
                } />

                {/* Protected Routes - Require Authentication */}
                <Route path="/dashboard" element={
                  <AuthenticatedLayout>
                    <Dashboard />
                  </AuthenticatedLayout>
                } />
                <Route path="/checkout" element={
                  <AuthenticatedLayout>
                    <Checkout />
                  </AuthenticatedLayout>
                } />
                <Route path="/appointments" element={
                  <ProtectedRoute>
                    <AuthenticatedLayout>
                      <Appointments />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />

                {/* Role-Specific Protected Routes - ALL require onboarding approval */}
                <Route path="/admin/*" element={
                  <ProtectedRoute requiredRole="admin">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/vendor/*" element={
                  <ProtectedRoute requiredRole="vendor">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/vendor" element={
                  <ProtectedRoute requiredRole="vendor">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/cart" element={
                  user ? (
                    <AuthenticatedLayout>
                      <CartPage />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <CartPage />
                    </PublicLayout>
                  )
                } />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/checkout-test" element={
                  user ? (
                    <AuthenticatedLayout>
                      <CheckoutFlowTest />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <CheckoutFlowTest />
                    </PublicLayout>
                  )
                } />
                <Route path="/product/:id" element={
                  user ? (
                    <AuthenticatedLayout>
                      <ProductDetails />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <ProductDetails />
                    </PublicLayout>
                  )
                } />
                <Route path="/service/:id" element={
                  user ? (
                    <AuthenticatedLayout>
                      <ServiceDetails />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <ServiceDetails />
                    </PublicLayout>
                  )
                } />
                <Route path="/staff" element={
                  <ProtectedRoute requiredRole="vendor">
                    <AuthenticatedLayout>
                      <Staff />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/vendor/services" element={
                  <ProtectedRoute requiredRole="vendor">
                    <AuthenticatedLayout>
                      <VendorServices />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/vendor/schedule" element={
                  <ProtectedRoute requiredRole="vendor">
                    <AuthenticatedLayout>
                      <VendorSchedule />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/retailer/*" element={
                  <ProtectedRoute requiredRole="retailer">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/retailer" element={
                  <ProtectedRoute requiredRole="retailer">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/products" element={
                  <ProtectedRoute requiredRole="retailer">
                    <AuthenticatedLayout>
                      <Products />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/b2b-orders" element={
                  <ProtectedRoute requiredRole="retailer">
                    <AuthenticatedLayout>
                      <B2BOrders />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute requiredRole="retailer">
                    <AuthenticatedLayout>
                      <RetailerOrders />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/retailer/payments" element={
                  <ProtectedRoute requiredRole="retailer">
                    <AuthenticatedLayout>
                      <RetailerPayments />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/manufacturer/*" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer/products" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <AuthenticatedLayout>
                      <ManufacturerProducts />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer/orders" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <AuthenticatedLayout>
                      <ManufacturerOrders />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer/payments" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <AuthenticatedLayout>
                      <ManufacturerPayments />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/client/*" element={
                  <ProtectedRoute requiredRole="client">
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                } />
                
                {/* Category Routes */}
                <Route path="/category/:slug" element={
                  user ? (
                    <AuthenticatedLayout>
                      <DynamicCategory />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <DynamicCategory />
                    </PublicLayout>
                  )
                } />
                <Route path="/services/:category" element={
                  user ? (
                    <AuthenticatedLayout>
                      <Category />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <Category />
                    </PublicLayout>
                  )
                } />
                
                <Route path="/page/:slug" element={
                  user ? (
                    <AuthenticatedLayout>
                      <DynamicPage />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <DynamicPage />
                    </PublicLayout>
                  )
                } />
                 
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={
                  user ? (
                    <AuthenticatedLayout>
                      <NotFound />
                    </AuthenticatedLayout>
                  ) : (
                    <PublicLayout>
                      <NotFound />
                    </PublicLayout>
                  )
                } />
              </Routes>
            </OnboardingGuard>
          </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CurrencyProvider>
        <CartProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
          <AppContent />
      </TooltipProvider>
      </CartProvider>
      </CurrencyProvider>
    </AuthProvider>
  </QueryClientProvider>
);


// const App = () => (
//   <QueryClientProvider client={queryClient}>
//     <AuthProvider>
//       <CurrencyProvider>
//         <CartProvider>
//         <TooltipProvider>
//         <Toaster />
//         <Sonner />
//         <BrowserRouter>
//           <AppContent />
//         </BrowserRouter>
//       </TooltipProvider>
//       </CartProvider>
//       </CurrencyProvider>
//     </AuthProvider>
//   </QueryClientProvider>
// );

export default App;
