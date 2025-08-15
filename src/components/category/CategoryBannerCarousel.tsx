import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { useCMS } from '@/hooks/useCMS';

interface CategoryBannerCarouselProps {
  categorySlug: string;
  className?: string;
}

export const CategoryBannerCarousel = ({ categorySlug, className }: CategoryBannerCarouselProps) => {
  const [banners, setBanners] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const { fetchCategoryBanners } = useCMS();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const loadBanners = async () => {
      if (categorySlug) {
        console.log('🔍 Loading banners for category:', categorySlug);
        const categoryBanners = await fetchCategoryBanners(categorySlug);
        console.log('📊 Found banners:', categoryBanners);
        setBanners(categoryBanners);
      }
    };
    
    loadBanners();
  }, [categorySlug, fetchCategoryBanners]);

  // Auto-advance carousel
  useEffect(() => {
    if (banners.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length]);

  if (!banners.length) {
    return null;
  }

  const sortedBanners = [...banners].sort((a, b) => a.position - b.position);

  if (sortedBanners.length === 1) {
    const banner = sortedBanners[0];
    const imageUrl = isMobile && banner.mobile_image_url ? banner.mobile_image_url : banner.image_url;
    
    return (
      <div className={`relative h-64 md:h-96 rounded-lg overflow-hidden ${className}`}>
        <div 
          className="w-full h-full cursor-pointer"
          onClick={() => banner.cta_url && window.open(banner.cta_url, '_blank')}
        >
          <img
            src={imageUrl}
            alt={banner.title || 'Category banner'}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`relative h-64 md:h-96 rounded-lg overflow-hidden ${className}`}>
      <Carousel
        orientation="horizontal"
        className="w-full h-full"
        opts={{
          align: "start",
          loop: true,
        }}
      >
        <CarouselContent className="h-full">
          {sortedBanners.map((banner, index) => {
            const imageUrl = isMobile && banner.mobile_image_url ? banner.mobile_image_url : banner.image_url;
            
            return (
              <CarouselItem key={banner.id} className="h-full">
                <div className="relative h-full">
                  <div 
                    className="w-full h-full cursor-pointer"
                    onClick={() => banner.cta_url && window.open(banner.cta_url, '_blank')}
                  >
                    <img
                      src={imageUrl}
                      alt={banner.title || 'Category banner'}
                      className="w-full h-full object-cover"
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        
        {sortedBanners.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
          </>
        )}
      </Carousel>

      {/* Dots indicator */}
      {sortedBanners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
          {sortedBanners.map((_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex ? 'bg-white' : 'bg-white/50'
              }`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
};