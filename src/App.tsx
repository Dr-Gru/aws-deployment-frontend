
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { CartProvider } from "@/hooks/useCart";
import { Navigation } from "@/components/layout/Navigation";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/client/Browse";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import Products from "./pages/vendor/Products";
import ManufacturerProducts from "./pages/manufacturer/ManufacturerProducts";
import ManufacturerOrders from "./pages/manufacturer/ManufacturerOrders";
import ManufacturerPayments from "./pages/manufacturer/ManufacturerPayments";
import NotFound from "./pages/NotFound";
import Services from "./pages/Services";
import Appointments from "./pages/Appointments";
import Staff from "./pages/Staff";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CartProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <Navigation />
            <main className="container mx-auto px-4 py-6">
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                {/* Role-specific dashboard routes */}
                <Route path="/admin/*" element={<Dashboard />} />
                <Route path="/vendor/*" element={<Dashboard />} />
                <Route path="/retailer/*" element={<Dashboard />} />
                <Route path="/manufacturer/*" element={<Dashboard />} />
                <Route path="/client/*" element={<Dashboard />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/products" element={<Products />} />
                <Route path="/manufacturer/products" element={<ManufacturerProducts />} />
                <Route path="/manufacturer/orders" element={<ManufacturerOrders />} />
                <Route path="/manufacturer/payments" element={<ManufacturerPayments />} />
                <Route path="/services" element={<Services />} />
                <Route path="/appointments" element={<Appointments />} />
                <Route path="/staff" element={<Staff />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </TooltipProvider>
      </CartProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
