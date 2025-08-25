
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/hooks/useCart";
import { CurrencyProvider } from "@/hooks/useCurrency";

import { Navigation } from "@/components/layout/Navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OnboardingGuard } from "@/components/auth/OnboardingGuard";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/client/Browse";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import Products from "./pages/vendor/Products";
import POSSystem from "./pages/retailer/POSSystem";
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
import { Footer } from "@/components/layout/Footer";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CurrencyProvider>
        <CartProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <OnboardingGuard>
              <Routes>
                {/* Homepage with custom layout */}
                <Route path="/" element={<Index />} />
                
                {/* All other routes with standard navigation */}
                <Route path="/auth" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Auth />
                    </main>
                    <Footer />
                  </div>
                } />
                <Route path="/onboarding" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Onboarding />
                    </main>
                    <Footer />
                  </div>
                } />
                
                {/* Public Routes */}
                <Route path="/browse" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Browse />
                    </main>
                    <Footer />
                  </div>
                } />
                <Route path="/shop" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Shop />
                    </main>
                    <Footer />
                  </div>
                } />
                <Route path="/search" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Search />
                    </main>
                    <Footer />
                  </div>
                } />
                <Route path="/live-shopping" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <LiveShopping />
                    </main>
                  </div>
                } />

                {/* Protected Routes - Require Authentication */}
                <Route path="/dashboard" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Dashboard />
                    </main>
                  </div>
                } />
                <Route path="/checkout" element={
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Checkout />
                      </main>
                    </div>
                } />
                <Route path="/appointments" element={
                  <ProtectedRoute>
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Appointments />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />

                {/* Role-Specific Protected Routes - ALL require onboarding approval */}
                <Route path="/admin/*" element={
                  <ProtectedRoute requiredRole="admin">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                
                <Route path="/vendor/*" element={
                  <ProtectedRoute requiredRole="vendor">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/vendor" element={
                  <ProtectedRoute requiredRole="vendor">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/services" element={
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Services />
                      </main>
                      <Footer />
                    </div>
                } />
                <Route path="/cart" element={
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <CartPage />
                      </main>
                      <Footer />
                    </div>
                } />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/checkout-test" element={
                    <div>
                      <Navigation />
                      <main>
                        <CheckoutFlowTest />
                      </main>
                      <Footer />
                    </div>
                } />
                <Route path="/product/:id" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <ProductDetails />
                    </main>
                    <Footer />
                  </div>
                } />
                <Route path="/service/:id" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <ServiceDetails />
                    </main>
                    <Footer />
                  </div>
                } />
                <Route path="/staff" element={
                  <ProtectedRoute requiredRole="vendor">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Staff />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/vendor/services" element={
                  <ProtectedRoute requiredRole="vendor">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <VendorServices />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/vendor/schedule" element={
                  <ProtectedRoute requiredRole="vendor">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <VendorSchedule />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                
                <Route path="/retailer/*" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/retailer" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/products" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Products />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/pos" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <POSSystem />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/b2b-orders" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <B2BOrders />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <RetailerOrders />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/retailer/payments" element={
                  <ProtectedRoute requiredRole="retailer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <RetailerPayments />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                
                <Route path="/manufacturer/*" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer/products" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <ManufacturerProducts />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer/orders" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <ManufacturerOrders />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/manufacturer/payments" element={
                  <ProtectedRoute requiredRole="manufacturer">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <ManufacturerPayments />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                
                <Route path="/client/*" element={
                  <ProtectedRoute requiredRole="client">
                    <div>
                      <Navigation />
                      <main className="container mx-auto px-4 py-6">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                
                {/* Category Routes */}
                <Route path="/category/:slug" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Category />
                    </main>
                  </div>
                } />
                <Route path="/services/:category" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <Category />
                    </main>
                  </div>
                } />
                
                <Route path="/page/:slug" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <DynamicPage />
                    </main>
                    <Footer />
                  </div>
                } />
                 
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={
                  <div>
                    <Navigation />
                    <main className="container mx-auto px-4 py-6">
                      <NotFound />
                    </main>
                  </div>
                } />
              </Routes>
            </OnboardingGuard>
          </div>
        </BrowserRouter>
      </TooltipProvider>
      </CartProvider>
      </CurrencyProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
