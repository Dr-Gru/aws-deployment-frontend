import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Star, 
  ArrowRight,
  Zap,
  Heart,
  Crown
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const CosmosHeroBanner: React.FC = () => {
  return (
    <section className="relative min-h-[500px] w-full overflow-hidden bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        {/* Floating stars */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white rounded-full animate-pulse opacity-80" />
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-white rounded-full animate-pulse delay-1000 opacity-60" />
        <div className="absolute bottom-1/3 left-1/3 w-3 h-3 bg-white rounded-full animate-pulse delay-500 opacity-70" />
        <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-white rounded-full animate-pulse delay-700 opacity-90" />
        <div className="absolute bottom-1/4 right-1/2 w-1 h-1 bg-white rounded-full animate-pulse delay-300 opacity-80" />
        
        {/* Gradient overlays */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-purple-600/20 to-transparent" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-gradient-to-l from-blue-600/20 to-transparent" />
        
        {/* Cosmic circles */}
        <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-gradient-to-br from-purple-400/10 to-blue-400/10 animate-pulse" />
        <div className="absolute bottom-10 left-10 w-24 h-24 rounded-full bg-gradient-to-br from-blue-400/10 to-purple-400/10 animate-pulse delay-1000" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-16 flex items-center min-h-[500px]">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          {/* Badge */}
          <Badge 
            variant="outline" 
            className="px-4 py-2 text-white border-white/30 bg-white/10 backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Kenya's Premier Beauty Marketplace
          </Badge>

          {/* Main heading */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
              Discover Your
              <span className="block bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
                Beauty Universe
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto leading-relaxed">
              Connect with verified beauty professionals, explore premium products, 
              and experience the future of beauty shopping in Kenya
            </p>
          </div>

          {/* Feature highlights */}
          <div className="flex flex-wrap justify-center gap-6 text-white/80">
            <div className="flex items-center space-x-2">
              <Crown className="h-5 w-5 text-purple-300" />
              <span className="text-sm font-medium">500+ Verified Professionals</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-300" />
              <span className="text-sm font-medium">25,000+ Happy Clients</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-300" />
              <span className="text-sm font-medium">Live Shopping Experience</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button size="lg" className="px-8 py-3 bg-white text-black hover:bg-white/90 text-lg font-semibold" asChild>
              <Link to="/browse">
                Explore Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="px-8 py-3 border-white/30 text-white hover:bg-white/10 text-lg backdrop-blur-sm" 
              asChild
            >
              <Link to="/services">
                Book a Service
              </Link>
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center items-center gap-8 pt-8 text-white/60">
            <div className="flex items-center space-x-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm">4.8/5 Average Rating</span>
            </div>
            <div className="flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-purple-300" />
              <span className="text-sm">Premium Quality Assured</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-blue-300" />
              <span className="text-sm">Instant Booking Available</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};