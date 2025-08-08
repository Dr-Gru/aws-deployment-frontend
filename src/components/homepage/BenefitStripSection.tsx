
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Shield, 
  Clock, 
  Star, 
  Zap, 
  Users, 
  Award,
  CheckCircle,
  Heart
} from 'lucide-react';

export const BenefitStripSection = () => {
  const benefits = [
    {
      icon: <Shield className="h-8 w-8 text-blue-600" />,
      title: "Verified Professionals",
      description: "All service providers are thoroughly vetted and verified for quality assurance"
    },
    {
      icon: <Clock className="h-8 w-8 text-green-600" />,
      title: "Instant Booking",
      description: "Book appointments instantly with real-time availability and confirmation"
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-600" />,
      title: "Quality Guarantee",
      description: "100% satisfaction guarantee on all services and products with easy returns"
    },
    {
      icon: <Zap className="h-8 w-8 text-purple-600" />,
      title: "Live Shopping",
      description: "Interactive shopping sessions with live demonstrations and expert advice"
    },
    {
      icon: <Users className="h-8 w-8 text-pink-600" />,
      title: "Trusted Community",
      description: "Join 25,000+ satisfied customers and verified beauty professionals"
    },
    {
      icon: <Award className="h-8 w-8 text-orange-600" />,
      title: "Premium Brands",
      description: "Access to authentic products from top local and international brands"
    },
    {
      icon: <CheckCircle className="h-8 w-8 text-emerald-600" />,
      title: "Secure Payments",
      description: "Multiple secure payment options with buyer protection and easy refunds"
    },
    {
      icon: <Heart className="h-8 w-8 text-red-600" />,
      title: "Personalized Care",
      description: "Tailored recommendations based on your preferences and beauty goals"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Why Choose Urembo Hub?</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience Kenya's most trusted beauty and wellness ecosystem with features designed for your success
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => (
            <Card 
              key={index} 
              className="text-center p-6 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 border-0 bg-white/70 backdrop-blur-sm group"
            >
              <CardContent className="p-0">
                <div className="flex justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {benefit.icon}
                </div>
                <h3 className="font-bold text-lg mb-3 group-hover:text-primary transition-colors">
                  {benefit.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
