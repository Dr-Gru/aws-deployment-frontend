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
  const { type, id } = useParams<{ type: string; id: string }>();
  // const { } = useCMS(); // Not needed for this component
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  const { getServicesByCategoryId } = useServices();
  const { getProductsByCategoryId } = useProducts();
  
  const [loading, setLoading] = useState(true);
  const [categoryInfo, setCategoryInfo] = useState<{
    name: string;
    type: 'service' | 'product';
    level: number;
    parentPath: string;
    id: string;
  } | null>(null);
  const [items, setItems] = useState<unknown[]>([]);
  const [filteredItems, setFilteredItems] = useState<unknown[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const itemsPerPage = 12;

  useEffect(() => {
    if (!type || !id) return;
    
    const fetchCategoryData = async () => {
      setLoading(true);
      
      try {
        if (type === 'service') {
          // Find the service category by ID
          const serviceCategory = serviceCategories.find(cat => cat.id === id);
          if (serviceCategory) {
            const parentPath = serviceCategory.parentId ? 
              serviceCategories.find(p => p.id === serviceCategory.parentId)?.name + ' > ' : '';
            
            setCategoryInfo({
              name: serviceCategory.name,
              type: 'service',
              level: serviceCategory.level || 1,
              parentPath,
              id: serviceCategory.id
            });
            
            // Get services for this service category using API
            const response = await getServicesByCategoryId(id);
            if (response.success && response.data) {
              setItems(response.data);
              setFilteredItems(response.data);
            } else {
              setItems([]);
              setFilteredItems([]);
            }
          } else {
            setCategoryInfo(null);
            setItems([]);
            setFilteredItems([]);
          }
        } else if (type === 'product') {
          // Find the product category by ID
          const productCategory = productCategories.find(cat => cat.id === id);
          if (productCategory) {
            const parentPath = productCategory.parentId ?
              productCategories.find(p => p.id === productCategory.parentId)?.name + ' > ' : '';
            
            setCategoryInfo({
              name: productCategory.name,
              type: 'product',
              level: productCategory.level || 1,
              parentPath,
              id: productCategory.id
            });
            
            // Get products for this category using API
            const response = await getProductsByCategoryId(id);
            if (response.success && response.data) {
              setItems(response.data);
              setFilteredItems(response.data);
            } else {
              setItems([]);
              setFilteredItems([]);
            }
          } else {
            setCategoryInfo(null);
            setItems([]);
            setFilteredItems([]);
          }
        } else {
          // Invalid type
          setCategoryInfo(null);
          setItems([]);
          setFilteredItems([]);
        }
      } catch (error) {
        console.error('Error fetching category data:', error);
        setCategoryInfo(null);
        setItems([]);
        setFilteredItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryData();
  }, [type, id, serviceCategories, productCategories, getServicesByCategoryId, getProductsByCategoryId]);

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
      filtered = filtered.filter(item => {
        const itemWithPrice = item as { price?: number };
        return itemWithPrice.price && itemWithPrice.price >= filters.priceRange[0] && itemWithPrice.price <= filters.priceRange[1];
      });
    }
    
    if (filters.subcategories.length > 0) {
      filtered = filtered.filter(item => {
        const itemWithCategory = item as { subcategory?: string; category?: string };
        return filters.subcategories.includes(itemWithCategory.subcategory || itemWithCategory.category || '');
      });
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
      <CategoryBannerCarousel categorySlug={id || ''} />
      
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
              {displayedItems.map((item, index) => {
                const itemWithId = item as { id?: string };
                return categoryInfo.type === 'service' ? (
                  <ServiceCard key={itemWithId.id || index} service={item} />
                ) : (
                  <ProductCard key={itemWithId.id || index} product={item} />
                );
              })}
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