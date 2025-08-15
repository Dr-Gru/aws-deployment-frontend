import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Filter } from 'lucide-react';
import { CategoryBannerCarousel } from '@/components/category/CategoryBannerCarousel';
import { CategoryFilters } from '@/components/category/CategoryFilters';
import { VendorCard } from '@/components/category/VendorCard';
import { useCMS } from '@/hooks/useCMS';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';

// Sample data - replace with actual API calls
const sampleVendors = [
  {
    vendor_id: '1',
    vendor_name: 'Hair Haven Studio',
    image_url: '/placeholder.svg',
    subcategory: 'Braiding',
    price: '$45',
    currency: 'USD',
    rating: 4.8,
    review_count: 127,
    distance: '0.5 miles',
    availability: 'Available today',
    tags: ['Walk-ins welcome', 'Expert stylist'],
    is_verified: true
  },
  // Add more sample data...
];

export const DynamicCategory = () => {
  const { slug } = useParams<{ slug: string }>();
  const { fetchCategoryBanners } = useCMS();
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  
  const [categoryBanners, setCategoryBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryInfo, setCategoryInfo] = useState<{
    name: string;
    type: 'service' | 'product';
    level: number;
    parentPath?: string;
  } | null>(null);

  useEffect(() => {
    const loadCategoryData = async () => {
      if (!slug) return;
      
      setLoading(true);
      try {
        // Fetch category banners
        const banners = await fetchCategoryBanners(slug);
        setCategoryBanners(banners);

        // Find category info from service or product categories
        const allCategories = [...serviceCategories, ...productCategories];
        const matchedCategory = allCategories.find(cat => cat.slug === slug);
        
        if (matchedCategory) {
          const categoryType = serviceCategories.includes(matchedCategory as any) ? 'service' : 'product';
          
          // Build breadcrumb path
          let parentPath = '';
          if (matchedCategory.parent_id) {
            const parent = allCategories.find(cat => cat.id === matchedCategory.parent_id);
            if (parent) {
              parentPath = parent.name;
              if (parent.parent_id) {
                const grandParent = allCategories.find(cat => cat.id === parent.parent_id);
                if (grandParent) {
                  parentPath = `${grandParent.name} > ${parentPath}`;
                }
              }
            }
          }

          setCategoryInfo({
            name: matchedCategory.name,
            type: categoryType,
            level: matchedCategory.level,
            parentPath
          });
        } else {
          // Fallback for legacy routes or direct category names
          const categoryName = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          setCategoryInfo({
            name: categoryName,
            type: 'service',
            level: 1
          });
        }
      } catch (error) {
        console.error('Error loading category data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCategoryData();
  }, [slug, serviceCategories, productCategories, fetchCategoryBanners]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-muted-foreground">Loading category...</div>
      </div>
    );
  }

  if (!categoryInfo) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Category Not Found</h2>
          <p className="text-muted-foreground">The requested category could not be found.</p>
        </div>
      </div>
    );
  }

  const pageTitle = categoryInfo.type === 'service' 
    ? `${categoryInfo.name} Services` 
    : `${categoryInfo.name} Products`;
    
  const itemType = categoryInfo.type === 'service' ? 'service' : 'product';
  const itemTypeLabel = categoryInfo.type === 'service' ? 'services' : 'products';

  return (
    <div className="min-h-screen bg-background">
      {/* Category Banners */}
      {categoryBanners.length > 0 && (
        <CategoryBannerCarousel 
          banners={categoryBanners} 
          categorySlug={slug}
          onUpdate={() => {
            // Reload category banners after admin updates
            fetchCategoryBanners(slug!).then(setCategoryBanners);
          }}
        />
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters - Desktop */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-4">
              <CategoryFilters />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                {categoryInfo.parentPath && (
                  <nav className="text-sm text-muted-foreground mb-2">
                    {categoryInfo.parentPath} &gt; {categoryInfo.name}
                  </nav>
                )}
                <h1 className="text-3xl font-bold">{pageTitle}</h1>
                <p className="text-muted-foreground mt-1">
                  {sampleVendors.length} {itemTypeLabel} found
                </p>
              </div>

              {/* Mobile Filter Button */}
              <div className="lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <CategoryFilters />
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
              {sampleVendors.map((vendor) => (
                <VendorCard 
                  key={vendor.vendor_id} 
                  vendor_id={vendor.vendor_id}
                  vendor_name={vendor.vendor_name}
                  image_url={vendor.image_url}
                  logo_url={vendor.image_url}
                  subcategory={vendor.subcategory}
                  price={45}
                  duration={60}
                />
              ))}
            </div>

            {/* Load More */}
            <div className="text-center">
              <Button variant="outline" size="lg">
                Load More {itemType === 'service' ? 'Services' : 'Products'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};