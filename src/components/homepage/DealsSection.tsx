import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, Star, ShoppingCart } from 'lucide-react';
import { useFlashSales } from '@/hooks/useFlashSales';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

const DealsSection = () => {
  const { getActiveFlashSales, getFeaturedFlashSales, loading } = useFlashSales();
  const { formatPrice } = useGlobalCurrency();
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const activeDeals = getActiveFlashSales();
  const featuredDeals = getFeaturedFlashSales();
  const featuredDeal = featuredDeals[0];

  useEffect(() => {
    if (!featuredDeal) return;

    const updateCountdown = () => {
      const now = new Date().getTime();
      const endTime = new Date(featuredDeal.end_date).getTime();
      const distance = endTime - now;

      if (distance > 0) {
        setTimeLeft({
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      } else {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [featuredDeal]);

  const calculateSalePrice = (originalPrice: number, discountType: string, discountValue: number) => {
    if (discountType === 'percentage') {
      return originalPrice * (1 - discountValue / 100);
    } else {
      return Math.max(0, originalPrice - discountValue);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Loading Flash Deals...</h2>
          </div>
        </div>
      </section>
    );
  }

  if (activeDeals.length === 0) {
    return null;
  }

  const CountdownTimer = ({ timeLeft }: { timeLeft: { hours: number; minutes: number; seconds: number } }) => (
    <div className="flex items-center space-x-4 bg-gradient-to-r from-destructive/10 to-destructive/5 px-6 py-4 rounded-lg border border-destructive/20">
      <Clock className="h-6 w-6 text-destructive animate-pulse" />
      <div className="flex items-center space-x-2 text-destructive">
        <span className="text-lg font-medium">Deal ends in:</span>
        <div className="flex items-center space-x-1 font-mono font-bold text-xl">
          <span className="bg-destructive text-destructive-foreground px-3 py-2 rounded-md min-w-[3rem] text-center">
            {String(timeLeft.hours).padStart(2, '0')}
          </span>
          <span className="text-destructive">:</span>
          <span className="bg-destructive text-destructive-foreground px-3 py-2 rounded-md min-w-[3rem] text-center">
            {String(timeLeft.minutes).padStart(2, '0')}
          </span>
          <span className="text-destructive">:</span>
          <span className="bg-destructive text-destructive-foreground px-3 py-2 rounded-md min-w-[3rem] text-center">
            {String(timeLeft.seconds).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );

  const DealCard = ({ sale }: { sale: any }) => {
    const firstItem = sale.items?.[0];
    const originalPrice = firstItem?.original_price || 100;
    const salePrice = firstItem?.sale_price || calculateSalePrice(originalPrice, sale.discount_type, sale.discount_value);
    
    return (
      <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-0 bg-background">
        <div className="relative overflow-hidden">
          <img 
            src={sale.image_url || "/api/placeholder/300/200"} 
            alt={sale.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <Badge className="absolute top-3 left-3 bg-destructive hover:bg-destructive">
            {sale.discount_type === 'percentage' ? `${sale.discount_value}%` : `$${sale.discount_value}`} OFF
          </Badge>
          <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm rounded-full p-2">
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 fill-warning text-warning" />
              <span className="text-xs font-medium">4.8</span>
            </div>
          </div>
        </div>
        
        <CardContent className="p-4">
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
                {sale.title}
              </h3>
              <p className="text-sm text-muted-foreground">{sale.partner?.business_name}</p>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(salePrice)}
                  </span>
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(originalPrice)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {sale.stock_remaining ? `${sale.stock_remaining} left` : 'Limited time'}
                </p>
              </div>
            </div>
            
            <Button 
              className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
              size="sm"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Grab Deal Now
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const displayFeaturedDeal = featuredDeal || activeDeals[0];

  return (
    <section className="w-full py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 space-y-6">
          <div>
            <h2 className="text-4xl font-bold mb-4">
              <span className="text-destructive">Flash Deals</span> & Special Offers
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Limited-time offers approved by our partners. Don't miss out on these exclusive deals!
            </p>
          </div>
          
          {featuredDeal && <CountdownTimer timeLeft={timeLeft} />}
        </div>

        {/* Featured Deal */}
        {displayFeaturedDeal && (
          <div className="mb-12">
            <Card className="overflow-hidden bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
              <div className="grid md:grid-cols-2 gap-6 p-6">
                <div className="relative overflow-hidden rounded-lg">
                  <img 
                    src={displayFeaturedDeal.image_url || "/api/placeholder/400/300"} 
                    alt={displayFeaturedDeal.title}
                    className="w-full h-64 object-cover"
                  />
                  <Badge className="absolute top-4 left-4 bg-destructive hover:bg-destructive text-lg px-3 py-1">
                    {displayFeaturedDeal.discount_type === 'percentage' 
                      ? `${displayFeaturedDeal.discount_value}%` 
                      : `$${displayFeaturedDeal.discount_value}`} OFF
                  </Badge>
                </div>
                
                <div className="flex flex-col justify-center space-y-4">
                  <div>
                    <Badge variant="secondary" className="mb-2">Featured Deal</Badge>
                    <h3 className="text-2xl font-bold mb-2">{displayFeaturedDeal.title}</h3>
                    <p className="text-muted-foreground mb-4">{displayFeaturedDeal.partner?.business_name}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl font-bold text-primary">
                        {formatPrice(
                          displayFeaturedDeal.items?.[0]?.sale_price || 
                          calculateSalePrice(100, displayFeaturedDeal.discount_type, displayFeaturedDeal.discount_value)
                        )}
                      </span>
                      <span className="text-xl text-muted-foreground line-through">
                        {formatPrice(displayFeaturedDeal.items?.[0]?.original_price || 100)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 fill-warning text-warning" />
                        <span>4.8 (234 reviews)</span>
                      </div>
                      {displayFeaturedDeal.stock_remaining && (
                        <span>Only {displayFeaturedDeal.stock_remaining} left!</span>
                      )}
                    </div>
                  </div>
                  
                  <Button size="lg" className="w-full md:w-auto">
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Grab This Deal Now
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Other Deals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {activeDeals.filter(deal => !deal.is_featured).map((sale) => (
            <DealCard key={sale.id} sale={sale} />
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center">
          <Button variant="outline" size="lg">
            View All Deals
          </Button>
        </div>
      </div>
    </section>
  );
};

export { DealsSection };
