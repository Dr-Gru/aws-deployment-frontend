
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Shield, Star, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export const ModernCallToActionSection = () => {
  const { user } = useAuth();

  if (user) {
    return (
      <section className="py-20 bg-gradient-to-br from-primary to-primary/80 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.1)_0%,_transparent_50%)]"></div>
        
        <div className="container mx-auto px-6 relative">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-6 px-6 py-3 bg-white/20 backdrop-blur-sm text-white border-white/30">
              Welcome Back!
            </Badge>
            
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Continue Your Beauty Journey
            </h2>
            
            <p className="text-xl mb-12 text-white/90 leading-relaxed">
              Access your dashboard, check your appointments, and discover new favorites
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              {[
                { name: 'Dashboard', href: '/dashboard', icon: <Users className="h-6 w-6" /> },
                { name: 'Appointments', href: '/appointments', icon: <Shield className="h-6 w-6" /> },
                { name: 'Shop', href: '/shop', icon: <Star className="h-6 w-6" /> },
                { name: 'Live Shopping', href: '/live-shopping', icon: <Zap className="h-6 w-6" /> }
              ].map((action, index) => (
                <Link key={index} to={action.href}>
                  <div className="bg-white/10 backdrop-blur-sm hover:bg-white/20 p-6 rounded-xl transition-all duration-300 hover:-translate-y-1 group">
                    <div className="text-white group-hover:scale-110 transition-transform mb-3 flex justify-center">
                      {action.icon}
                    </div>
                    <h3 className="font-semibold text-white">{action.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gradient-to-br from-primary to-primary/80 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.1)_0%,_transparent_50%)]"></div>
      
      {/* Decorative Elements */}
      <div className="absolute top-20 right-20 w-32 h-32 bg-white/5 rounded-full animate-pulse"></div>
      <div className="absolute bottom-20 left-20 w-24 h-24 bg-white/5 rounded-full animate-pulse delay-1000"></div>
      <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white/5 rounded-full animate-pulse delay-500"></div>
      
      <div className="container mx-auto px-6 relative">
        <div className="text-center max-w-4xl mx-auto">
          <Badge variant="secondary" className="mb-6 px-6 py-3 bg-white/20 backdrop-blur-sm text-white border-white/30">
            Join Our Community
          </Badge>
          
          <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Ready to Transform Your
            <span className="block">Beauty Experience?</span>
          </h2>
          
          <p className="text-xl mb-12 text-white/90 max-w-3xl mx-auto leading-relaxed">
            Join 25,000+ satisfied customers and trusted beauty professionals who have discovered 
            Kenya's most comprehensive beauty and wellness marketplace
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <Button 
              size="lg" 
              className="bg-white text-primary hover:bg-white/90 text-lg px-10 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300" 
              asChild
            >
              <Link to="/auth">
                Get Started Today
                <ArrowRight className="ml-2 h-6 w-6" />
              </Link>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="border-2 border-white text-white hover:bg-white hover:text-primary text-lg px-10 py-4 rounded-full font-semibold transition-all duration-300" 
              asChild
            >
              <Link to="/browse">
                Explore Services
              </Link>
            </Button>
          </div>
          
          {/* Trust Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center">
              <Shield className="h-8 w-8 mb-3 text-white/80" />
              <span className="font-semibold">Secure & Verified</span>
              <span className="text-sm text-white/70">100% Safe Transactions</span>
            </div>
            <div className="flex flex-col items-center">
              <Star className="h-8 w-8 mb-3 text-white/80" />
              <span className="font-semibold">5-Star Rated</span>
              <span className="text-sm text-white/70">Top Customer Satisfaction</span>
            </div>
            <div className="flex flex-col items-center">
              <Users className="h-8 w-8 mb-3 text-white/80" />
              <span className="font-semibold">25k+ Happy Users</span>
              <span className="text-sm text-white/70">Growing Community</span>
            </div>
            <div className="flex flex-col items-center">
              <Zap className="h-8 w-8 mb-3 text-white/80" />
              <span className="font-semibold">Instant Access</span>
              <span className="text-sm text-white/70">Start Immediately</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
