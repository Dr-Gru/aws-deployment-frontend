import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useCMS } from '@/hooks/useCMS';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';
import { useServices } from '@/hooks/useServices';
import { useProducts } from '@/hooks/useProducts';
import { CategoryBannerCarousel } from '@/components/category/CategoryBannerCarousel';
import { CategoryFilters } from '@/components/category/CategoryFilters';
import { VendorCard } from '@/components/category/VendorCard';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { ServiceCard } from '@/components/services/ServiceCard';
import { ProductCard } from '@/components/products/ProductCard';

export const DynamicCategory = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categoryBanners } = useCMS();
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  const { services } = useServices();
  const { products } = useProducts();
  
  const [loading, setLoading] = useState(true);
  const [categoryInfo, setCategoryInfo] = useState<{
    name: string;
    type: 'service' | 'product';
    level: number;
    parentPath: string;
    id: string;
  } | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [filteredItems, setFilteredItems] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const itemsPerPage = 12;

  useEffect(() => {
    if (!slug) return;
    
    // Find the category in service categories
    const serviceCategory = serviceCategories.find(cat => cat.slug === slug);
    if (serviceCategory) {
      const parentPath = serviceCategory.parent_id ? 
        serviceCategories.find(p => p.id === serviceCategory.parent_id)?.name + ' > ' : '';
      
      setCategoryInfo({
        name: serviceCategory.name,
        type: 'service',
        level: serviceCategory.level || 1,
        parentPath,
        id: serviceCategory.id
      });
      
      // Get services for this service category
      const categoryServices = services.filter(s => s.category_id === serviceCategory.id);
      setItems(categoryServices);
      setFilteredItems(categoryServices);
      setLoading(false);
      return;
    }

    // Find the category in product categories  
    const productCategory = productCategories.find(cat => cat.slug === slug);
    if (productCategory) {
      const parentPath = productCategory.parent_id ?
        productCategories.find(p => p.id === productCategory.parent_id)?.name + ' > ' : '';
      
      setCategoryInfo({
        name: productCategory.name,
        type: 'product',
        level: productCategory.level || 1,
        parentPath,
        id: productCategory.id
      });
      
      // Get products for this category
      const categoryProducts = products.filter(p => p.category === productCategory.name);
      setItems(categoryProducts);
      setFilteredItems(categoryProducts);
      setLoading(false);
      return;
    }

    // Category not found
    setLoading(false);
  }, [slug, serviceCategories, productCategories, services, products]);

  const handleFiltersChange = (filters: {
    categories: string[];
    subcategories: string[];
    actualServices: string[];
    priceRange: number[];
    duration: string;
  }) => {
    // Apply filters to items and update filteredItems
    let filtered = [...items];
    
    if (filters.priceRange.length === 2) {
      filtered = filtered.filter(item => 
        item.price >= filters.priceRange[0] && item.price <= filters.priceRange[1]
      );
    }
    
    if (filters.subcategories.length > 0) {
      filtered = filtered.filter(item => 
        filters.subcategories.includes(item.subcategory || item.category)
      );
    }
    
    setFilteredItems(filtered);
  };

  const loadMore = () => {
    setCurrentPage(prev => prev + 1);
    if (currentPage * itemsPerPage >= filteredItems.length) {
      setHasMore(false);
    }
  };

  const displayedItems = filteredItems.slice(0, currentPage * itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!categoryInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Category Not Found</h1>
          <p className="text-muted-foreground">The category you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Category Banner */}
      <CategoryBannerCarousel categorySlug={slug || ''} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-8">
              <CategoryFilters 
                onFiltersChange={handleFiltersChange}
                categoryType={categoryInfo.type}
                selectedCategoryId={categoryInfo.id}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Category Header */}
            <div className="mb-8">
              {categoryInfo.parentPath && (
                <nav className="text-sm text-muted-foreground mb-2">
                  {categoryInfo.parentPath}{categoryInfo.name}
                </nav>
              )}
              <h1 className="text-3xl font-bold mb-4">{categoryInfo.name}</h1>
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground">
                  {filteredItems.length} {categoryInfo.type === 'service' ? 'services' : 'products'} found
                </p>
                
                {/* Mobile Filter Button */}
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="lg:hidden">
                      <SlidersHorizontal className="h-4 w-4 mr-2" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <CategoryFilters 
                      onFiltersChange={handleFiltersChange}
                      categoryType={categoryInfo.type}
                      selectedCategoryId={categoryInfo.id}
                    />
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
              {displayedItems.map((item, index) => (
                categoryInfo.type === 'service' ? (
                  <ServiceCard key={item.id || index} service={item} />
                ) : (
                  <ProductCard key={item.id || index} product={item} />
                )
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && filteredItems.length > displayedItems.length && (
              <div className="text-center">
                <Button onClick={loadMore} variant="outline" size="lg">
                  Load More
                </Button>
              </div>
            )}

            {/* No Results */}
            {filteredItems.length === 0 && (
              <div className="text-center py-16">
                <Filter className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or search criteria.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};