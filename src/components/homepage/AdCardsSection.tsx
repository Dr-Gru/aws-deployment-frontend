import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AdCard {
  id: string;
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  backgroundImage?: string;
  backgroundColor: string;
}

export const AdCardsSection: React.FC = () => {
  const adCards: AdCard[] = [
    {
      id: '1',
      title: 'Professional Beauty Training',
      description: 'Enhance your skills with certified courses from leading beauty professionals.',
      ctaText: 'Learn More',
      ctaLink: '/services',
      backgroundColor: 'from-purple-500 to-pink-500'
    },
    {
      id: '2', 
      title: 'Premium Beauty Products',
      description: 'Shop exclusive beauty products from trusted brands with amazing discounts.',
      ctaText: 'Shop Now',
      ctaLink: '/shop',
      backgroundColor: 'from-blue-500 to-teal-500'
    }
  ];

  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold" style={{ color: 'hsl(var(--title-blue))' }}>
          Special Offers
        </h2>
        <p className="text-muted-foreground" style={{ color: 'hsl(var(--text-gray))' }}>
          Don't miss out on these amazing opportunities
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        {adCards.map((card) => (
          <Card key={card.id} className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden border-0">
            <div className={`bg-gradient-to-br ${card.backgroundColor} p-6 md:p-8 text-white relative min-h-[200px] flex flex-col justify-between`}>
              <div className="space-y-4">
                <h3 className="text-xl md:text-2xl font-bold leading-tight">
                  {card.title}
                </h3>
                <p className="text-white/90 leading-relaxed">
                  {card.description}
                </p>
              </div>
              
              <Button 
                size="lg" 
                className="mt-6 bg-white/20 text-white border-white/30 hover:bg-white/30 backdrop-blur-sm group-hover:translate-x-1 transition-all duration-300"
                asChild
              >
                <Link to={card.ctaLink} className="flex items-center space-x-2">
                  <span>{card.ctaText}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              
              {/* Decorative elements */}
              <div className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full animate-pulse" />
              <div className="absolute bottom-8 right-8 w-4 h-4 bg-white/20 rounded-full" />
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
};