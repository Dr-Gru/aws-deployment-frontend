import React from 'react';
import { MainHeader } from '@/components/layout/MainHeader';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { HeroBannerCarousel } from '@/components/homepage/HeroBannerCarousel';
import { CategoriesSection } from '@/components/homepage/CategoriesSection';
import { FeaturedSections } from '@/components/homepage/FeaturedSections';
import { LiveShoppingSection } from '@/components/homepage/LiveShoppingSection';
import { DealsSection } from '@/components/homepage/DealsSection';
import { TestimonialsSection } from '@/components/homepage/TestimonialsSection';
import { PopupAnnouncements } from '@/components/homepage/PopupAnnouncements';
import { PartnerSection } from '@/components/homepage/PartnerSection';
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
      <PopupAnnouncements />

      {/* Main Header */}
      <MainHeader />

      {/* Main Navigation */}
      <MainNavigation />

      {/* Hero Banner Carousel - Full Width */}
      <div className="w-full">
        <HeroBannerCarousel />
      </div>

      <div className="container mx-auto px-4 py-6 space-y-16">

        {/* Platform Statistics */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center hover:shadow-md transition-shadow">
              <CardContent className="p-4 md:p-6">
                <div className={`flex justify-center mb-3 ${stat.color}`}>
                  {stat.icon}
                </div>
                <div className="text-2xl md:text-3xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Categories Section */}
        <CategoriesSection />

        {/* Flash Deals Section */}
        <DealsSection />

        {/* Featured Sections */}
        <FeaturedSections />

        {/* Live Shopping Section */}
        <LiveShoppingSection />

        {/* Platform Benefits */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Why Choose Urembo Hub?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Experience the best of Kenya's beauty and wellness ecosystem with our comprehensive platform
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-0">
                  <div className="flex justify-center mb-4">
                    {benefit.icon}
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Testimonials Section */}
        <TestimonialsSection />

        {/* Call to Action for Non-authenticated Users */}
        {!user && (
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 p-8 md:p-12 text-center">
            <div className="relative z-10 space-y-6">
              <div className="space-y-4">
                <Badge variant="outline" className="px-4 py-2">
                  Join Our Community
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold">
                  Ready to Transform Your Beauty Journey?
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                  Join thousands of satisfied customers and business owners who trust Urembo Hub 
                  for their beauty and wellness needs
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button size="lg" className="px-8" asChild>
                  <Link to="/auth">
                    Get Started Today
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="px-8" asChild>
                  <Link to="/browse">
                    Browse Services
                  </Link>
                </Button>
              </div>
              
              <div className="flex items-center justify-center space-x-8 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4" />
                  <span>Secure & Verified</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4" />
                  <span>5-Star Rated</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4" />
                  <span>25k+ Happy Users</span>
                </div>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-10 right-10 w-20 h-20 bg-primary rounded-full animate-pulse" />
              <div className="absolute bottom-10 left-10 w-16 h-16 bg-primary rounded-full animate-pulse delay-1000" />
              <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-primary rounded-full animate-pulse delay-500" />
            </div>
          </section>
        )}

        {/* Quick Access for Authenticated Users */}
        {user && (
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
        )}
      </div>
    </div>
  );
}