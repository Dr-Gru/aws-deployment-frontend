import React from 'react';
import { MainHeader } from '@/components/layout/MainHeader';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { HeroBannerCarousel } from '@/components/homepage/HeroBannerCarousel';
import { CategoriesSection } from '@/components/homepage/CategoriesSection';
import { FeaturedSections } from '@/components/homepage/FeaturedSections';
import { LiveShoppingSection } from '@/components/homepage/LiveShoppingSection';
import { DealsSection } from '@/components/homepage/DealsSection';
import { TopSellingProductsSection } from '@/components/homepage/TopSellingProductsSection';
import { PromotionalCardsSection } from '@/components/homepage/PromotionalCardsSection';
import { StickyNavigation } from '@/components/layout/StickyNavigation';
import { AdCardsSection } from '@/components/homepage/AdCardsSection';
import { PopupAnnouncements } from '@/components/homepage/PopupAnnouncements';
import { PartnerSection } from '@/components/homepage/PartnerSection';
import { FlashSalesSection } from '@/components/homepage/FlashSalesSection';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  ShoppingBag, 
  Star, 
  TrendingUp, 
  ArrowRight,
  Heart,
  Zap,
  Shield,
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { user } = useAuth();

  // Platform statistics
  const stats = [
    { 
      label: "Service Providers", 
      value: "500+", 
      icon: <Users className="h-5 w-5" />,
      color: "text-blue-600"
    },
    { 
      label: "Products", 
      value: "10,000+", 
      icon: <ShoppingBag className="h-5 w-5" />,
      color: "text-green-600"
    },
    { 
      label: "Happy Clients", 
      value: "25,000+", 
      icon: <Heart className="h-5 w-5" />,
      color: "text-red-600"
    },
    { 
      label: "Cities Covered", 
      value: "50+", 
      icon: <TrendingUp className="h-5 w-5" />,
      color: "text-purple-600"
    }
  ];

  // Platform benefits
  const benefits = [
    {
      icon: <Shield className="h-8 w-8 text-blue-600" />,
      title: "Verified Professionals",
      description: "All service providers are verified and vetted for quality assurance"
    },
    {
      icon: <Clock className="h-8 w-8 text-green-600" />,
      title: "Instant Booking",
      description: "Book appointments instantly with real-time availability"
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-600" />,
      title: "Quality Guarantee",
      description: "100% satisfaction guarantee on all services and products"
    },
    {
      icon: <Zap className="h-8 w-8 text-purple-600" />,
      title: "Live Shopping",
      description: "Interactive shopping sessions with real-time demonstrations"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Popup Announcements */}
      {/* <PopupAnnouncements /> */}

      {/* Main Header */}
      <MainHeader />

      {/* Main Navigation */}
      <MainNavigation />

      {/* Hero Banner Carousel - Full Width */}
      <div className="w-full">
        <HeroBannerCarousel />
      </div>

      <div className="container mx-auto px-4 py-6 space-y-16">
        {/* Categories Section */}
        <CategoriesSection />

        {/* Ad Cards Section */}
        {/* <AdCardsSection /> */}
      </div>

      {/* Unified Flash Sales Section - Full Width */}
      {/* <FlashSalesSection /> */}

      <div className="container mx-auto px-4 py-6 space-y-16">

        {/* Featured Sections */}
        {/* <FeaturedSections /> */}
      </div>

      {/* Live Shopping Section - Full Width */}
      <div className="w-full bg-gradient-to-br from-red-500/5 to-pink-500/5 py-16">
        <div className="container mx-auto px-4">
          {/* <LiveShoppingSection /> */}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-16">
        {/* Top Selling Products Section */}
        {/* <TopSellingProductsSection /> */}
        
        {/* Promotional Cards Section */}
        {/* <PromotionalCardsSection /> */}
      </div>

      {/* Partner Section - Full Width */}
      <div className="w-full bg-gradient-to-br from-primary/5 to-primary/10 py-16">
        <div className="container mx-auto px-4">
          {/* <PartnerSection /> */}
        </div>
      </div>


      {/* Quick Access for Authenticated Users */}
      {user && (
        <div className="container mx-auto px-4 py-6">
          <section className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
              <p className="text-muted-foreground">Quick access to your favorite features</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: 'Dashboard', href: '/dashboard', icon: <TrendingUp className="h-6 w-6" /> },
                { name: 'Appointments', href: '/appointments', icon: <Users className="h-6 w-6" /> },
                { name: 'Shop Products', href: '/shop', icon: <ShoppingBag className="h-6 w-6" /> },
                { name: 'Live Shopping', href: '/live-shopping', icon: <Zap className="h-6 w-6" /> }
              ].map((action, index) => (
                <Link key={index} to={action.href}>
                  <Card className="hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <div className="flex justify-center mb-3 text-primary">
                        {action.icon}
                      </div>
                      <h3 className="font-semibold text-sm">{action.name}</h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Footer */}
      {/* <Footer /> */}
    </div>
  );
}