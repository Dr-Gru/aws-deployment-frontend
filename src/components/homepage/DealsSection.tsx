import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Timer, Percent, Tag, ChevronRight } from 'lucide-react';

export const DealsSection = () => {
  // Mock deals data - in a real app, this would come from your CMS/database
  const [timeLeft, setTimeLeft] = React.useState({
    hours: 23,
    minutes: 45,
    seconds: 30
  });

  const deals = [
    {
      id: 1,
      title: 'Flash Sale: Hair Care Bundle',
      originalPrice: 5000,
      salePrice: 3500,
      discount: 30,
      image: '/placeholder.svg',
      vendor: 'Natural Beauty Co.',
      endsAt: '2024-01-25T23:59:59',
      stockLeft: 15,
      isFeatured: true
    },
    {
      id: 2,
      title: 'Weekend Special: Spa Package',
      originalPrice: 8000,
      salePrice: 6000,
      discount: 25,
      image: '/placeholder.svg',
      vendor: 'Serenity Spa',
      endsAt: '2024-01-25T23:59:59',
      stockLeft: 8,
      isFeatured: false
    },
    {
      id: 3,
      title: 'New Year Glow: Skincare Set',
      originalPrice: 12000,
      salePrice: 8400,
      discount: 30,
      image: '/placeholder.svg',
      vendor: 'Glow Beauty',
      endsAt: '2024-01-25T23:59:59',
      stockLeft: 23,
      isFeatured: false
    }
  ];

  // Update countdown timer
  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(price);
  };

  const CountdownTimer = () => (
    <div className="flex items-center space-x-4 bg-red-50 dark:bg-red-950/20 px-4 py-3 rounded-lg border border-red-200 dark:border-red-800">
      <Timer className="h-5 w-5 text-red-600" />
      <div className="flex items-center space-x-2 text-red-600">
        <span className="text-sm font-medium">Ends in:</span>
        <div className="flex items-center space-x-1 font-mono font-bold">
          <span className="bg-red-600 text-white px-2 py-1 rounded text-sm">
            {String(timeLeft.hours).padStart(2, '0')}
          </span>
          <span>:</span>
          <span className="bg-red-600 text-white px-2 py-1 rounded text-sm">
            {String(timeLeft.minutes).padStart(2, '0')}
          </span>
          <span>:</span>
          <span className="bg-red-600 text-white px-2 py-1 rounded text-sm">
            {String(timeLeft.seconds).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );

  const DealCard = ({ deal }: { deal: any }) => (
    <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden">
      <div className="relative">
        <img
          src={deal.image}
          alt={deal.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Discount Badge */}
        <div className="absolute top-3 left-3">
          <Badge className="bg-red-600 text-white font-bold text-sm">
            -{deal.discount}%
          </Badge>
        </div>

        {/* Stock Badge */}
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="text-xs">
            {deal.stockLeft} left
          </Badge>
        </div>
      </div>

      <CardContent className="p-4">
        <h3 className="font-semibold text-base mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {deal.title}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-3">{deal.vendor}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-primary">
                {formatPrice(deal.salePrice)}
              </span>
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(deal.originalPrice)}
              </span>
            </div>
            <div className="flex items-center text-xs text-green-600">
              <Percent className="h-3 w-3 mr-1" />
              Save {formatPrice(deal.originalPrice - deal.salePrice)}
            </div>
          </div>
        </div>
        
        <Button size="sm" className="w-full group-hover:bg-primary/90 transition-colors">
          Grab Deal Now
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Tag className="h-6 w-6 text-red-600" />
          <h2 className="text-2xl md:text-3xl font-bold">
            <span className="text-red-600">Flash Deals</span> & Special Offers
          </h2>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Limited time offers on your favorite beauty products and services. Don't miss out!
        </p>
        
        {/* Countdown Timer */}
        <div className="flex justify-center">
          <CountdownTimer />
        </div>
      </div>

      {/* Featured Deal */}
      {deals.find(deal => deal.isFeatured) && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500/10 to-orange-500/10 p-6 md:p-8">
          <div className="absolute top-4 left-4">
            <Badge className="bg-red-600 text-white font-bold animate-pulse">
              FEATURED DEAL
            </Badge>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <h3 className="text-2xl font-bold">
                {deals.find(deal => deal.isFeatured)?.title}
              </h3>
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-primary">
                  {formatPrice(deals.find(deal => deal.isFeatured)?.salePrice || 0)}
                </span>
                <span className="text-xl text-muted-foreground line-through">
                  {formatPrice(deals.find(deal => deal.isFeatured)?.originalPrice || 0)}
                </span>
                <Badge className="bg-green-600 text-white">
                  Save {deals.find(deal => deal.isFeatured)?.discount}%
                </Badge>
              </div>
              <p className="text-muted-foreground">
                by {deals.find(deal => deal.isFeatured)?.vendor}
              </p>
              <Button size="lg" className="bg-red-600 hover:bg-red-700">
                Claim This Deal
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
            
            <div className="relative">
              <img
                src={deals.find(deal => deal.isFeatured)?.image}
                alt="Featured deal"
                className="w-full h-64 object-cover rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Other Deals Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {deals.filter(deal => !deal.isFeatured).map((deal) => (
          <DealCard key={deal.id} deal={deal} />
        ))}
      </div>

      {/* View All Button */}
      <div className="text-center">
        <Button variant="outline" size="lg">
          View All Deals
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </section>
  );
};
