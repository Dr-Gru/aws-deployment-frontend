import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import { CategoryBannerCarousel } from '@/components/category/CategoryBannerCarousel';
import { CategoryFilters } from '@/components/category/CategoryFilters';
import { VendorCard } from '@/components/category/VendorCard';
import { useCMS } from '@/hooks/useCMS';
import { useServices } from '@/hooks/useServices';
import { useProducts } from '@/hooks/useProducts';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';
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
  const { fetchCategoryBanners, categories: cmsCategories } = useCMS();
  const { services } = useServices();
  const { products } = useProducts();
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  
  const [categoryBanners, setCategoryBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredResults, setFilteredResults] = useState<any[]>([]);
  const [categoryType, setCategoryType] = useState<'service' | 'product'>('service');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  useEffect(() => {
    const loadData = async () => {
      if (!slug) return;
      
      setLoading(true);
      try {
        const banners = await fetchCategoryBanners(slug);
        setCategoryBanners(banners);
        
        // Find the corresponding CMS category to determine what to show
        const cmsCategory = cmsCategories.find(cat => 
          (cat as any).category_id || (cat as any).product_category_id
        );
        
        if (cmsCategory) {
          setCategoryType(cmsCategory.category_type);
          if (cmsCategory.category_type === 'service') {
            setSelectedCategoryId((cmsCategory as any).category_id || '');
            // Load services based on category
            const categoryServices = services.filter(service => 
              service.category_id === (cmsCategory as any).category_id ||
              service.subcategory_id === (cmsCategory as any).subcategory_id
            );
            setFilteredResults(categoryServices);
          } else {
            setSelectedCategoryId((cmsCategory as any).product_category_id || '');
            // Load products based on category
            const categoryProducts = products.filter(product => {
              const category = productCategories.find(cat => cat.id === (cmsCategory as any).product_category_id);
              const subcategory = productCategories.find(cat => cat.id === (cmsCategory as any).product_subcategory_id);
              return product.category === category?.name || product.category === subcategory?.name;
            });
            setFilteredResults(categoryProducts);
          }
        } else {
          // Fallback to sample data
          setFilteredResults(sampleVendors);
        }
      } catch (error) {
        console.error('Error fetching category data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [slug, fetchCategoryBanners, cmsCategories, services, products, serviceCategories, productCategories]);

  const handleFiltersChange = (filters: {
    categories: string[];
    subcategories: string[];
    actualServices: string[];
    priceRange: number[];
    duration: string;
  }) => {
    if (categoryType === 'service') {
      let filtered = services;
      
      if (filters.categories.length > 0) {
        filtered = filtered.filter(service => filters.categories.includes(service.category_id || ''));
      }
      if (filters.subcategories.length > 0) {
        filtered = filtered.filter(service => filters.subcategories.includes(service.subcategory_id || ''));
      }
      if (filters.actualServices.length > 0) {
        filtered = filtered.filter(service => filters.actualServices.includes(service.actual_service_id || ''));
      }
      if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500) {
        filtered = filtered.filter(service => 
          service.price >= filters.priceRange[0] && service.price <= filters.priceRange[1]
        );
      }
      
      setFilteredResults(filtered);
    } else {
      let filtered = products;
      
      if (filters.categories.length > 0) {
        const categoryNames = filters.categories.map(id => 
          productCategories.find(cat => cat.id === id)?.name
        ).filter(Boolean);
        filtered = filtered.filter(product => categoryNames.includes(product.category || ''));
      }
      if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500) {
        filtered = filtered.filter(product => 
          product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]
        );
      }
      
      setFilteredResults(filtered);
    }
  };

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
      <CategoryBannerCarousel 
        banners={categoryBanners} 
        categorySlug={slug}
        onUpdate={() => {
          // Reload category banners after admin updates
          fetchCategoryBanners(slug!).then(setCategoryBanners);
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Desktop Filters - Left Column */}
          <div className="hidden lg:block">
            <CategoryFilters 
              categoryType={categoryType}
              selectedCategoryId={selectedCategoryId}
              onFiltersChange={handleFiltersChange}
            />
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
                      <CategoryFilters 
                        categoryType={categoryType}
                        selectedCategoryId={selectedCategoryId}
                        onFiltersChange={handleFiltersChange}
                      />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            )}

            {/* Results Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {slug?.charAt(0).toUpperCase()}{slug?.slice(1)} {categoryType === 'service' ? 'Services' : 'Products'}
              </h2>
              <p className="text-muted-foreground">
                Found {filteredResults.length} {categoryType === 'service' ? 'services' : 'products'} available
              </p>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredResults.length > 0 ? (
                filteredResults.map((item, index) => {
                  if (categoryType === 'service') {
                    const service = item;
                    return (
                      <VendorCard
                        key={service.id || index}
                        image_url={service.image_url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop'}
                        logo_url={'https://images.unsplash.com/photo-1494790108755-2616b612b5e5?w=80&h=80&fit=crop&crop=face'}
                        vendor_name={service.name}
                        subcategory={service.category || 'Service'}
                        price={service.price}
                        duration={service.duration_minutes}
                        vendor_id={service.vendor_id}
                        description={service.description || ''}
                      />
                    );
                  } else {
                    const product = item;
                    return (
                      <VendorCard
                        key={product.id || index}
                        image_url={product.image_url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop'}
                        logo_url={'https://images.unsplash.com/photo-1494790108755-2616b612b5e5?w=80&h=80&fit=crop&crop=face'}
                        vendor_name={product.name}
                        subcategory={product.category || 'Product'}
                        price={product.price}
                        duration={0}
                        vendor_id={product.retailer_id}
                        description={product.description || ''}
                      />
                    );
                  }
                })
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-muted-foreground">No {categoryType === 'service' ? 'services' : 'products'} found matching your criteria.</p>
                </div>
              )}
            </div>

            {/* Load More Button */}
            {filteredResults.length > 0 && (
              <div className="text-center mt-8">
                <Button variant="outline" size="lg">
                  Load More {categoryType === 'service' ? 'Services' : 'Products'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Category;