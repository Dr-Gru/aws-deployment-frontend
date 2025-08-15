import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Edit } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CategoryBannerManager } from './CategoryBannerManager';
import { useAuth } from '@/contexts/AuthContext';

interface CategoryBanner {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  mobile_image_url?: string;
  cta_text?: string;
  cta_url?: string;
  position: number;
  is_active?: boolean;
  category_slug?: string;
}

interface CategoryBannerCarouselProps {
  banners: CategoryBanner[];
  className?: string;
  categorySlug?: string;
  onUpdate?: () => void;
}

export const CategoryBannerCarousel = ({ banners, className, categorySlug, onUpdate }: CategoryBannerCarouselProps) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    if (banners.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length]);

  if (!banners.length) {
    return (
      <div className={`relative h-64 md:h-96 bg-muted rounded-lg flex items-center justify-center ${className}`}>
        <p className="text-muted-foreground">No banners configured for this category</p>
      </div>
    );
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
            alt={banner.title}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
        <div className="absolute inset-0 bg-black/40" />
        
        {/* Admin Edit Button */}
        {isAdmin && categorySlug && (
          <div className="absolute top-4 right-4">
            <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Banner
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Manage Category Banners</DialogTitle>
                </DialogHeader>
                <CategoryBannerManager
                  categorySlug={categorySlug}
                  banners={banners}
                  onUpdate={() => {
                    onUpdate?.();
                    setIsManageDialogOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        )}
        
        <div className="absolute inset-0 flex items-center justify-center text-center text-white p-6">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">{banner.title}</h1>
            {banner.subtitle && (
              <p className="text-lg md:text-xl mb-6 opacity-90">{banner.subtitle}</p>
            )}
            {banner.cta_text && (
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
                onClick={(e) => {
                  e.stopPropagation();
                  banner.cta_url && window.open(banner.cta_url, '_blank');
                }}
              >
                {banner.cta_text}
              </Button>
            )}
          </div>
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
                      alt={banner.title}
                      className="w-full h-full object-cover"
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                  </div>
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="absolute inset-0 flex items-center justify-center text-center text-white p-6">
                    <div className="max-w-2xl">
                      <h1 className="text-3xl md:text-5xl font-bold mb-4">{banner.title}</h1>
                      {banner.subtitle && (
                        <p className="text-lg md:text-xl mb-6 opacity-90">{banner.subtitle}</p>
                      )}
                      {banner.cta_text && (
                        <Button
                          size="lg"
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            banner.cta_url && window.open(banner.cta_url, '_blank');
                          }}
                        >
                          {banner.cta_text}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        
        {/* Admin Edit Button (shown on all slides) */}
        {isAdmin && categorySlug && (
          <div className="absolute top-4 right-4 z-10">
            <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Banners
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Manage Category Banners</DialogTitle>
                </DialogHeader>
                <CategoryBannerManager
                  categorySlug={categorySlug}
                  banners={banners}
                  onUpdate={() => {
                    onUpdate?.();
                    setIsManageDialogOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        )}
        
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