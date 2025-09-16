import React, { useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DynamicLogo } from '@/components/branding/DynamicLogo';
import { useCMS } from '@/hooks/useCMS';
import { FooterNewsletter } from './FooterNewsletter';
import { SocialMediaIcons } from './SocialMediaIcons';
import weconnectLogo  from '../../assets/weconnect.webp'
import womenowned from '../../assets/womenowned.webp'

export const Footer: React.FC = () => {
  const { footerContent, loading } = useCMS();

  const renderSection = useCallback((sectionKey: string) => {
    const section = footerContent?.find(item => item.section_key === sectionKey);
    if (!section || !section.is_active) return null;

    const content = section.content;

    switch (sectionKey) {
      case 'about':
        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <p className="leading-relaxed" style={{ color: '#344256' }}>{content?.text}</p>
          </div>
        );

      case 'quick_links':
        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <ul className="space-y-2">
              {content?.links?.map((link: { url: string; text: string }, index: number) => {
                // Check if link is to a dynamic page (starts with /page/)
                const isDynamicPage = link.url.startsWith('/page/');
                const isExternalLink = link.url.startsWith('http');
                
                return (
                  <li key={index}>
                    {isExternalLink ? (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-foreground transition-colors" style={{ color: '#344256' }}
                      >
                        {link.text}
                      </a>
                    ) : (
                      <Link 
                        to={link.url} 
                        className="hover:text-foreground transition-colors" style={{ color: '#344256' }}
                      >
                        {link.text}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );

      case 'contact':
        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <div className="space-y-2" style={{ color: '#344256' }}>
              {content?.email && (
                <p>Email: <a href={`mailto:${content.email}`} className="transition-colors">{content.email}</a></p>
              )}
              {content?.phone && (
                <p>Phone: <a href={`tel:${content.phone}`} className="transition-colors">{content.phone}</a></p>
              )}
              {content?.address && (
                <p>Address: {content.address}</p>
              )}
            </div>
          </div>
        );

      case 'social_media': {
        
        const mappedLinks = (section.content?.links || []).map((l: { name: string; link: string }) => ({
          platform: l.name?.trim().toLowerCase() || "",
          url: l.link,
          text: l.name,
        }));

        console.log("Footer social links mapped:", mappedLinks);

        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <SocialMediaIcons links={mappedLinks} />
          </div>
        );
      }
      

      default:
        return null;
    }
  }, [footerContent]);

  if (loading) {
    return (
      <footer className="bg-muted border-t">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center text-muted-foreground">Loading...</div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t mt-16" style={{ backgroundColor: 'hsl(var(--footer-bg))' }}>
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Logo and main info */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <DynamicLogo type="main_logo" className="h-8 max-w-[120px]" alt="Urembo Hub" />
            </Link>
            <p className="text-sm" style={{ color: '#344256' }}>
              Your premier beauty marketplace connecting clients with the best services and products.
            </p>
          </div>

          {/* Dynamic sections from CMS */}
          {renderSection('about')}
          {renderSection('quick_links')}
          {renderSection('contact')}
          
          {/* Newsletter Signup */}
          <div className="lg:col-span-1">
            <FooterNewsletter />
          </div>
        </div>

        {/* Social media section */}
        {/* <div className="border-t border-white mt-8 pt-8">
          <div className="space-y-6">
            <div className="flex justify-start gap-4">
              <img src={ weconnectLogo } alt="WeConnect" className="w-[180px] md:w-[250px] h-auto" />
              <img src={ womenowned } alt="Women Owned" className="w-[180px] md:w-[250px] h-auto" />
            </div>
            <div className="flex flex-col md:flex-row justify-between items-center">
              {renderSection('social_media')}
              <div className="text-sm mt-4 md:mt-0" style={{ color: '#344256' }}>
                © {new Date().getFullYear()} Urembo Hub. All rights reserved.
              </div>
            </div> 
          </div>
        </div> */}
        <div className="border-t border-white/20 mt-8 pt-8">
          <div className="space-y-6">

            {/* ===== First Section: Logos + Social Media Side by Side ===== */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              {/* Logos */}
              <div className="flex gap-4">
                <img src={weconnectLogo} alt="WeConnect" className="w-[180px] md:w-[250px] h-auto" />
                <img src={womenowned} alt="Women Owned" className="w-[180px] md:w-[250px] h-auto" />
              </div>

              
              {/* Social Media */}
              <div className="mt-4 md:mt-0">
                {renderSection("social_media")}
              </div>
            </div>

            {/* ===== Second Section: Copyright ===== */}
            <div className="text-sm text-center md:text-start" style={{ color: "#344256" }}>
              © {new Date().getFullYear()} Urembo Hub. All rights reserved.
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};