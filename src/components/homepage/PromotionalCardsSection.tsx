import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useCMS } from '@/hooks/useCMS';

export const PromotionalCardsSection: React.FC = () => {
  const { promotionalCards, loading } = useCMS();

  if (loading || !promotionalCards || promotionalCards.length === 0) {
    return null;
  }

  const activeCards = promotionalCards
    .filter(card => card.is_active)
    .sort((a, b) => a.position - b.position);

  if (activeCards.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold">Special Offers</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Don't miss out on these exclusive deals and promotions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeCards.map((card) => (
          <Card 
            key={card.id} 
            className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300"
            style={{ backgroundColor: card.background_color }}
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={card.image_url}
                alt={card.title}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            
            <CardContent className="p-6" style={{ color: card.text_color }}>
              <h3 className="text-xl font-bold mb-2">{card.title}</h3>
              
              {card.subtitle && (
                <p className="text-sm opacity-80 mb-3">{card.subtitle}</p>
              )}
              
              {card.description && (
                <p className="text-sm opacity-70 mb-4 line-clamp-2">
                  {card.description}
                </p>
              )}
              
              {card.cta_text && card.cta_link && (
                <Button 
                  size="sm" 
                  className="w-full" 
                  asChild
                >
                  <Link to={card.cta_link}>
                    {card.cta_text}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};