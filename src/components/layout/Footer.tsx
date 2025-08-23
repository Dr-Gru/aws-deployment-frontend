import React from 'react';
import { Link } from 'react-router-dom';
import { DynamicLogo } from '@/components/branding/DynamicLogo';
import { useCMS } from '@/hooks/useCMS';

export const Footer: React.FC = () => {
  const { footerContent, loading } = useCMS();

  if (loading) {
    return (
      <footer className="bg-muted border-t">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center text-muted-foreground">Loading...</div>
        </div>
      </footer>
    );
  }

  const renderSection = (sectionKey: string) => {
    const section = footerContent.find(item => item.section_key === sectionKey);
    if (!section || !section.is_active) return null;

    const content = section.content;

    switch (sectionKey) {
      case 'about':
        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <p className="text-muted-foreground leading-relaxed">{content?.text}</p>
          </div>
        );

      case 'quick_links':
        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <ul className="space-y-2">
              {content?.links?.map((link: any, index: number) => {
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
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.text}
                      </a>
                    ) : (
                      <Link 
                        to={link.url} 
                        className="text-muted-foreground hover:text-foreground transition-colors"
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
            <div className="space-y-2 text-muted-foreground">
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

      case 'social_media':
        return (
          <div key={sectionKey}>
            <h3 className="font-semibold text-lg mb-4">{section.title}</h3>
            <div className="flex space-x-4">
              {content?.links?.map((link: any, index: number) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors"
                  aria-label={link.text}
                >
                  {link.text}
                </a>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <footer className="bg-muted border-t mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo and main info */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <DynamicLogo type="main_logo" className="h-8 max-w-[120px]" alt="Urembo Hub" />
            </Link>
            <p className="text-muted-foreground text-sm">
              Your premier beauty marketplace connecting clients with the best services and products.
            </p>
          </div>

          {/* Dynamic sections from CMS */}
          {renderSection('about')}
          {renderSection('quick_links')}
          {renderSection('contact')}
        </div>

        {/* Social media section */}
        <div className="border-t border-muted-foreground/20 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            {renderSection('social_media')}
            <div className="text-muted-foreground text-sm mt-4 md:mt-0">
              © {new Date().getFullYear()} Urembo Hub. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};