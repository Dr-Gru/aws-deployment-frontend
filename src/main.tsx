import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.tsx";
import "./index.css";

// Import pages
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Shop from "./pages/Shop.tsx";
import Cart from "./pages/Cart.tsx";
import Search from "./pages/Search.tsx";
import Services from "./pages/Services.tsx";
import ServiceDetails from "./pages/ServiceDetails.tsx";
import ProductDetails from "./pages/ProductDetails.tsx";
import ProductShowcase from "./pages/ProductShowcase.tsx";
import Checkout from "./pages/Checkout.tsx";
import PaymentSuccess from "./pages/PaymentSuccess.tsx";
import Support from "./pages/Support.tsx";
import Onboarding from "./pages/Onboarding.tsx";
import Appointments from "./pages/Appointments.tsx";
import LiveShopping from "./pages/LiveShopping.tsx";
import LiveSession from "./pages/LiveSession.tsx";
import Category from "./pages/Category.tsx";
import { DynamicCategory } from "./pages/DynamicCategory.tsx";
import DynamicPage from "./pages/DynamicPage.tsx";
import NotFound from "./pages/NotFound.tsx";
import RestockRequests from "./pages/RestockRequests.tsx";
import Staff from "./pages/vendor/Staff.tsx";

// Import role-specific pages
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import ClientDashboard from "./pages/client/ClientDashboard.tsx";
import Browse from "./pages/client/Browse.tsx";
import VendorDashboard from "./pages/vendor/VendorDashboard.tsx";
import VendorServices from "./pages/vendor/VendorServices.tsx";
import VendorSchedule from "./pages/vendor/VendorSchedule.tsx";
import Products from "./pages/vendor/Products.tsx";
import RetailerDashboard from "./pages/retailer/RetailerDashboard.tsx";
import RetailerOrders from "./pages/retailer/RetailerOrders.tsx";
import RetailerPayments from "./pages/retailer/RetailerPayments.tsx";
import RetailerProducts from "./pages/retailer/RetailerProducts.tsx";
import B2BOrders from "./pages/retailer/B2BOrders.tsx";
import ManufacturerDashboard from "./pages/manufacturer/ManufacturerDashboard.tsx";
import ManufacturerProducts from "./pages/manufacturer/ManufacturerProducts.tsx";
import ManufacturerOrders from "./pages/manufacturer/ManufacturerOrders.tsx";
import ManufacturerPayments from "./pages/manufacturer/ManufacturerPayments.tsx";

// Import contexts and components
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { OnboardingGuard } from "@/components/auth/OnboardingGuard";
import { Toaster } from "@/components/ui/toaster";
import { useThemeApplication } from '@/hooks/useThemeApplication';

// Component to apply theme settings
const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  useThemeApplication();
  return <>{children}</>;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<App />}>
              <Route index element={<Index />} />
              <Route path="auth" element={<Auth />} />
              <Route path="shop" element={<Shop />} />
              <Route path="cart" element={<Cart />} />
              <Route path="search" element={<Search />} />
              <Route path="services" element={<Services />} />
              <Route path="services/:serviceId" element={<ServiceDetails />} />
              <Route path="products/:productId" element={<ProductDetails />} />
              <Route path="products" element={<ProductShowcase />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="payment-success" element={<PaymentSuccess />} />
              <Route path="support" element={<Support />} />
              <Route path="live-shopping" element={<LiveShopping />} />
              <Route path="live-session/:sessionId" element={<LiveSession />} />
              <Route path="category/:categoryId" element={<Category />} />
              <Route path="categories/:categorySlug" element={<DynamicCategory />} />
              <Route path="pages/:pageSlug" element={<DynamicPage />} />

              {/* Protected routes */}
              <Route path="dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              <Route path="onboarding" element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              } />

              <Route path="appointments" element={
                <ProtectedRoute>
                  <OnboardingGuard>
                    <Appointments />
                  </OnboardingGuard>
                </ProtectedRoute>
              } />

              <Route path="restock-requests" element={
                <ProtectedRoute>
                  <OnboardingGuard>
                    <RestockRequests />
                  </OnboardingGuard>
                </ProtectedRoute>
              } />

              <Route path="staff" element={
                <ProtectedRoute>
                  <OnboardingGuard>
                    <Staff />
                  </OnboardingGuard>
                </ProtectedRoute>
              } />

              {/* Admin routes */}
              <Route path="admin/*" element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['admin']}>
                    <OnboardingGuard>
                      <AdminDashboard />
                    </OnboardingGuard>
                  </RoleGuard>
                </ProtectedRoute>
              } />

              {/* Client routes */}
              <Route path="client/*" element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['client']}>
                    <OnboardingGuard>
                      <Routes>
                        <Route index element={<ClientDashboard />} />
                        <Route path="browse" element={<Browse />} />
                      </Routes>
                    </OnboardingGuard>
                  </RoleGuard>
                </ProtectedRoute>
              } />

              {/* Vendor routes */}
              <Route path="vendor/*" element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['vendor']}>
                    <OnboardingGuard>
                      <Routes>
                        <Route index element={<VendorDashboard />} />
                        <Route path="services" element={<VendorServices />} />
                        <Route path="schedule" element={<VendorSchedule />} />
                        <Route path="products" element={<Products />} />
                      </Routes>
                    </OnboardingGuard>
                  </RoleGuard>
                </ProtectedRoute>
              } />

              {/* Retailer routes */}
              <Route path="retailer/*" element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['retailer']}>
                    <OnboardingGuard>
                      <Routes>
                        <Route index element={<RetailerDashboard />} />
                        <Route path="orders" element={<RetailerOrders />} />
                        <Route path="products" element={<RetailerProducts />} />
                        <Route path="payments" element={<RetailerPayments />} />
                        <Route path="b2b-orders" element={<B2BOrders />} />
                      </Routes>
                    </OnboardingGuard>
                  </RoleGuard>
                </ProtectedRoute>
              } />

              {/* Manufacturer routes */}
              <Route path="manufacturer/*" element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['manufacturer']}>
                    <OnboardingGuard>
                      <Routes>
                        <Route index element={<ManufacturerDashboard />} />
                        <Route path="products" element={<ManufacturerProducts />} />
                        <Route path="orders" element={<ManufacturerOrders />} />
                        <Route path="payments" element={<ManufacturerPayments />} />
                      </Routes>
                    </OnboardingGuard>
                  </RoleGuard>
                </ProtectedRoute>
              } />

              {/* 404 route */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <Toaster />
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
);
