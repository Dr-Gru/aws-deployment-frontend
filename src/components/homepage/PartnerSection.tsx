import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { usePartnerSections } from '@/hooks/usePartnerSections';

export const PartnerSection: React.FC = () => {
  const { partnerSections, loading } = usePartnerSections();

  if (loading || partnerSections.length === 0) {
    return null;
  }

  return (
    <>
      {partnerSections.map((section) => (
        <section key={section.id} className="relative my-16">
          <div className="container mx-auto px-4">
            <div 
              className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white py-16 px-8"
              style={{
                backgroundImage: section.background_image 
                  ? `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${section.background_image})`
                  : 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(/placeholder.svg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="max-w-4xl mx-auto text-center space-y-6">
                <h2 className="text-4xl md:text-5xl font-bold leading-tight">
                  {section.title}
                </h2>
                
                {section.subtitle && (
                  <p className="text-xl md:text-2xl opacity-90 leading-relaxed max-w-2xl mx-auto">
                    {section.subtitle}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                  {section.cta1_text && section.cta1_link && (
                    <Button 
                      size="lg" 
                      className="px-8 py-3 bg-primary text-foreground border-2 border-primary text-lg font-semibold" 
                      asChild
                    >
                      <Link to={section.cta1_link}>
                        {section.cta1_text}
                      </Link>
                    </Button>
                  )}
                  
                  {section.cta2_text && section.cta2_link && (
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="px-8 py-3 border-white/30 text-white bg-transparent text-lg backdrop-blur-sm" 
                      asChild
                    >
                      <Link to={section.cta2_link}>
                        {section.cta2_text}
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
    </>
  );
};