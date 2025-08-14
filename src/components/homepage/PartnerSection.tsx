import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useCMSSettings } from '@/hooks/useCMSSettings';

export const PartnerSection: React.FC = () => {
  const { getSetting } = useCMSSettings();

  const title = getSetting('partner_section_title') || 'Ready to transform your beauty journey';
  const subtitle = getSetting('partner_section_subtitle') || 'Join thousands who have discovered their perfect beauty routine';
  const backgroundImage = getSetting('partner_section_background_image') || '/placeholder.svg';
  const cta1Text = getSetting('partner_section_cta1_text') || 'Get Started Today';
  const cta1Link = getSetting('partner_section_cta1_link') || '/auth';
  const cta2Text = getSetting('partner_section_cta2_text') || 'Browse Services';
  const cta2Link = getSetting('partner_section_cta2_link') || '/services';

  return (
    <section className="relative my-16">
      <div className="container mx-auto px-4">
        <div 
          className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white py-16 px-8"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold leading-tight">
              {title}
            </h2>
            
            <p className="text-xl md:text-2xl opacity-90 leading-relaxed max-w-2xl mx-auto">
              {subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button 
                size="lg" 
                className="px-8 py-3 bg-primary text-foreground border-2 border-primary text-lg font-semibold" 
                asChild
              >
                <Link to={cta1Link}>
                  {cta1Text}
                </Link>
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="px-8 py-3 border-white/30 text-white bg-transparent text-lg backdrop-blur-sm" 
                asChild
              >
                <Link to={cta2Link}>
                  {cta2Text}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};