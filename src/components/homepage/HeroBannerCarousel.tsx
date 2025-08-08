import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCMS } from '@/hooks/useCMS';

export const HeroBannerCarousel: React.FC = () => {
  const { banners, loading } = useCMS();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [bannerHeight, setBannerHeight] = useState(500);

  // Filter active banners and sort by position
  const activeBanners = banners.filter(banner => banner.is_active).sort((a, b) => a.position - b.position);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Calculate dynamic height based on image dimensions
  useEffect(() => {
    if (activeBanners.length === 0) return;
    
    const currentBanner = activeBanners[currentIndex];
    const imageUrl = isMobile && currentBanner.mobile_image_url ? currentBanner.mobile_image_url : currentBanner.image_url;
    
    const img = new Image();
    img.onload = () => {
      const aspectRatio = img.height / img.width;
      const viewportWidth = window.innerWidth;
      const maxHeight = isMobile ? 400 : 600;
      const minHeight = isMobile ? 300 : 400;
      
      let calculatedHeight = viewportWidth * aspectRatio;
      calculatedHeight = Math.max(minHeight, Math.min(maxHeight, calculatedHeight));
      
      setBannerHeight(calculatedHeight);
    };
    img.src = imageUrl;
  }, [activeBanners, currentIndex, isMobile]);

  // Auto-advance carousel
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === activeBanners.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [activeBanners.length]);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === activeBanners.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? activeBanners.length - 1 : prevIndex - 1
    );
  };

  if (loading || activeBanners.length === 0) {
    return (
      <section className="relative w-full h-[400px] md:h-[500px] bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Welcome to Urembo Hub</h1>
          <p className="text-lg md:text-xl opacity-90">Your beauty marketplace is loading...</p>
        </div>
      </section>
    );
  }

  const currentBanner = activeBanners[currentIndex];

  return (
    <section 
      className="relative w-full overflow-hidden -mx-4 md:mx-0" 
      style={{ height: `${bannerHeight}px` }}
    >
      {/* Banner Image */}
      <div className="absolute inset-0">
        <img
          src={isMobile && currentBanner.mobile_image_url ? currentBanner.mobile_image_url : currentBanner.image_url}
          alt={currentBanner.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
        <div className="max-w-3xl text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
            {currentBanner.title}
          </h1>
          
          {currentBanner.subtitle && (
            <p className="text-lg md:text-xl mb-8 opacity-90 leading-relaxed">
              {currentBanner.subtitle}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            {currentBanner.cta_text && currentBanner.cta_link && (
              <Button 
                size="lg" 
                className="px-8 py-3 bg-white text-black hover:bg-white/90 text-lg font-semibold"
                asChild
              >
                <Link to={currentBanner.cta_link}>
                  {currentBanner.cta_text}
                </Link>
              </Button>
            )}
            
            {currentBanner.cta_text_2 && currentBanner.cta_link_2 && (
              <Button 
                size="lg" 
                variant="outline" 
                className="px-8 py-3 border-white/30 text-white hover:bg-white/10 text-lg backdrop-blur-sm"
                asChild
              >
                <Link to={currentBanner.cta_link_2}>
                  {currentBanner.cta_text_2}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Controls - Only show if more than one banner */}
      {activeBanners.length > 1 && (
        <>
          {/* Arrow Navigation */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-all backdrop-blur-sm"
            aria-label="Previous banner"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-all backdrop-blur-sm"
            aria-label="Next banner"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
            {activeBanners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-white'
                    : 'bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Go to banner ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};