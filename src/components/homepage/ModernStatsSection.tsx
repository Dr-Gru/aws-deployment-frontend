
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  ShoppingBag, 
  Heart, 
  TrendingUp, 
  MapPin,
  Award,
  Clock,
  Star
} from 'lucide-react';

export const ModernStatsSection = () => {
  const stats = [
    { 
      label: "Beauty Professionals", 
      value: "1,500+", 
      icon: <Users className="h-6 w-6" />,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      description: "Verified service providers"
    },
    { 
      label: "Premium Products", 
      value: "15,000+", 
      icon: <ShoppingBag className="h-6 w-6" />,
      color: "text-green-600",
      bgColor: "bg-green-50",
      description: "Authentic beauty items"
    },
    { 
      label: "Happy Customers", 
      value: "25,000+", 
      icon: <Heart className="h-6 w-6" />,
      color: "text-red-600",
      bgColor: "bg-red-50",
      description: "Satisfied clients"
    },
    { 
      label: "Cities Covered", 
      value: "47+", 
      icon: <MapPin className="h-6 w-6" />,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      description: "Across Kenya"
    },
    { 
      label: "Services Completed", 
      value: "50,000+", 
      icon: <Award className="h-6 w-6" />,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      description: "Successful bookings"
    },
    { 
      label: "Average Rating", 
      value: "4.9★", 
      icon: <Star className="h-6 w-6" />,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      description: "Customer satisfaction"
    },
    { 
      label: "Response Time", 
      value: "<2min", 
      icon: <Clock className="h-6 w-6" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      description: "Average support response"
    },
    { 
      label: "Growth Rate", 
      value: "300%", 
      icon: <TrendingUp className="h-6 w-6" />,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      description: "Year over year"
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by Kenya's Beauty Community</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            See why thousands of customers and professionals choose Urembo Hub for their beauty and wellness needs
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card 
              key={index} 
              className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 bg-gradient-to-br from-white to-gray-50"
            >
              <CardContent className="p-6">
                <div className={`inline-flex p-4 rounded-2xl ${stat.bgColor} mb-4`}>
                  <div className={stat.color}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  {stat.value}
                </div>
                <div className="font-semibold text-sm mb-1">
                  {stat.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {stat.description}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
