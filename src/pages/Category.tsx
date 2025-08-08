import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import { CategoryBannerCarousel } from '@/components/category/CategoryBannerCarousel';
import { CategoryFilters } from '@/components/category/CategoryFilters';
import { VendorCard } from '@/components/category/VendorCard';
import { useCMS } from '@/hooks/useCMS';
import { useIsMobile } from '@/hooks/use-mobile';

// Sample vendor data for demonstration
const sampleVendors = [
  {
    vendor_id: '1',
    vendor_name: 'Bella Beauty Studio',
    image_url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop',
    logo_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b5e5?w=80&h=80&fit=crop&crop=face',
    subcategory: 'Hair Styling',
    price: 85,
    duration: 90,
    currency: 'USD',
    description: 'Professional hair styling with the latest trends and techniques.'
  },
  {
    vendor_id: '2',
    vendor_name: 'Glow Spa & Wellness',
    image_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop',
    logo_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face',
    subcategory: 'Facial Treatments',
    price: 120,
    duration: 75,
    currency: 'USD',
    description: 'Rejuvenating facial treatments for glowing, healthy skin.'
  },
  {
    vendor_id: '3',
    vendor_name: 'Elite Nails',
    image_url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=300&fit=crop',
    logo_url: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=80&h=80&fit=crop&crop=face',
    subcategory: 'Manicure & Pedicure',
    price: 65,
    duration: 60,
    currency: 'USD',
    description: 'Expert nail care with premium products and attention to detail.'
  },
  {
    vendor_id: '4',
    vendor_name: 'Color Studio Pro',
    image_url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=400&h=300&fit=crop',
    logo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=face',
    subcategory: 'Hair Coloring',
    price: 150,
    duration: 180,
    currency: 'USD',
    description: 'Professional hair coloring and highlighting services.'
  },
  {
    vendor_id: '5',
    vendor_name: 'Serenity Massage',
    image_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop',
    logo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
    subcategory: 'Massage Therapy',
    price: 95,
    duration: 60,
    currency: 'USD',
    description: 'Relaxing therapeutic massage for stress relief and wellness.'
  },
  {
    vendor_id: '6',
    vendor_name: 'Glam Makeup Studio',
    image_url: 'https://images.unsplash.com/photo-1487412912207-890bbac098a7?w=400&h=300&fit=crop',
    logo_url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=80&h=80&fit=crop&crop=face',
    subcategory: 'Makeup Application',
    price: 75,
    duration: 45,
    currency: 'USD',
    description: 'Professional makeup application for special events and occasions.'
  }
];

const Category = () => {
  const { slug } = useParams<{ slug: string }>();
  const isMobile = useIsMobile();
  const { fetchCategoryBanners } = useCMS();
  const [categoryBanners, setCategoryBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBanners = async () => {
      if (!slug) return;
      
      setLoading(true);
      try {
        const banners = await fetchCategoryBanners(slug);
        setCategoryBanners(banners);
      } catch (error) {
        console.error('Error fetching category banners:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBanners();
  }, [slug, fetchCategoryBanners]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="animate-pulse">
          <div className="h-64 md:h-96 bg-muted" />
          <div className="container mx-auto px-4 py-8">
            <div className="grid lg:grid-cols-4 gap-8">
              <div className="hidden lg:block">
                <div className="h-96 bg-muted rounded-lg" />
              </div>
              <div className="lg:col-span-3">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-80 bg-muted rounded-lg" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Category Banner Carousel */}
      <CategoryBannerCarousel banners={categoryBanners} />

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Desktop Filters - Left Column */}
          <div className="hidden lg:block">
            <CategoryFilters />
          </div>

          {/* Main Content - Right Column */}
          <div className="lg:col-span-3">
            {/* Mobile Filter Button */}
            {isMobile && (
              <div className="mb-6">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Filter className="w-4 h-4 mr-2" />
                      Filters & Sort
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <CategoryFilters />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            )}

            {/* Results Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {slug?.charAt(0).toUpperCase()}{slug?.slice(1)} Services
              </h2>
              <p className="text-muted-foreground">
                Found {sampleVendors.length} services available
              </p>
            </div>

            {/* Vendor Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {sampleVendors.map((vendor) => (
                <VendorCard
                  key={vendor.vendor_id}
                  image_url={vendor.image_url}
                  logo_url={vendor.logo_url}
                  vendor_name={vendor.vendor_name}
                  subcategory={vendor.subcategory}
                  price={vendor.price}
                  duration={vendor.duration}
                  currency={vendor.currency}
                  vendor_id={vendor.vendor_id}
                  description={vendor.description}
                />
              ))}
            </div>

            {/* Load More Button */}
            <div className="text-center mt-8">
              <Button variant="outline" size="lg">
                Load More Services
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Category;