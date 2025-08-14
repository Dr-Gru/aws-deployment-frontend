import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useCMS } from '@/hooks/useCMS';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';
import { useServices } from '@/hooks/useServices';
import { useProducts } from '@/hooks/useProducts';

export const CategoriesSection = () => {
  const { categories, loading } = useCMS();
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  const { services } = useServices();
  const { products } = useProducts();

  // Helper function to get category info and provider count
  const getCategoryInfo = (category: any) => {
    if (category.category_type === 'service') {
      const serviceCategory = serviceCategories.find(c => c.id === category.category_id);
      const subcategory = serviceCategories.find(c => c.id === category.subcategory_id);
      const categoryName = subcategory?.name || serviceCategory?.name || 'Unknown Category';
      const providerCount = services.filter(s => 
        s.category_id === category.category_id && 
        (!subcategory || s.subcategory_id === category.subcategory_id)
      ).length;
      return { categoryName, providerCount, slug: serviceCategory?.slug || 'unknown' };
    } else {
      const productCategory = productCategories.find(c => c.id === category.product_category_id);
      const subcategory = productCategories.find(c => c.id === category.product_subcategory_id);
      const categoryName = subcategory?.name || productCategory?.name || 'Unknown Category';
      const providerCount = products.filter(p => 
        p.category === productCategory?.name && 
        (!subcategory || p.category === subcategory?.name)
      ).length;
      return { categoryName, providerCount, slug: productCategory?.slug || 'unknown' };
    }
  };
  
  const serviceCategoriesToShow = categories
    .filter(cat => cat.category_type === 'service' && cat.is_active)
    .sort((a, b) => a.position - b.position)
    .map(cat => {
      const { categoryName, providerCount, slug } = getCategoryInfo(cat);
      return {
        name: categoryName,
        image: cat.image_url,
        href: `/category/${slug}`,
        count: `${providerCount}+ provider${providerCount !== 1 ? 's' : ''}`
      };
    });

  const productCategoriesToShow = categories
    .filter(cat => cat.category_type === 'product' && cat.is_active)
    .sort((a, b) => a.position - b.position)
    .map(cat => {
      const { categoryName, providerCount, slug } = getCategoryInfo(cat);
      return {
        name: categoryName,
        image: cat.image_url,
        href: `/category/${slug}`,
        count: `${providerCount}+ product${providerCount !== 1 ? 's' : ''}`
      };
    });

  const CategoryCard = ({ category }: { category: any }) => (
    <Link to={category.href}>
      <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
        <CardContent className="p-0">
          <div className="relative h-40 overflow-hidden">
            <img 
              src={category.image} 
              alt={category.name}
              className="w-full h-full object-cover transition-transform group-hover:scale-110"
            />
          </div>
          <div className="p-4 text-center">
            <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors">
              {category.name}
            </h3>
            <p className="text-sm text-muted-foreground">{category.count}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  if (loading) {
    return (
      <div className="space-y-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-64" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-40 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Services Categories */}
      {serviceCategoriesToShow.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Beauty Services</h2>
              <p className="text-muted-foreground">Book appointments with top professionals</p>
            </div>
            <Link 
              to="/browse" 
              className="hidden md:flex items-center text-primary hover:text-primary/80 font-medium transition-colors"
            >
              View All Services
              <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
          
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {serviceCategoriesToShow.map((category, index) => (
                <CarouselItem key={index} className="pl-2 md:pl-4 basis-1/2 md:basis-1/4">
                  <CategoryCard category={category} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
          
          <div className="md:hidden text-center">
            <Link 
              to="/browse" 
              className="inline-flex items-center text-primary hover:text-primary/80 font-medium transition-colors"
            >
              View All Services
              <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
        </section>
      )}

      {/* Products Categories */}
      {productCategoriesToShow.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Beauty Products</h2>
              <p className="text-muted-foreground">Shop from trusted beauty retailers</p>
            </div>
            <Link 
              to="/shop" 
              className="hidden md:flex items-center text-primary hover:text-primary/80 font-medium transition-colors"
            >
              View All Products
              <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
          
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {productCategoriesToShow.map((category, index) => (
                <CarouselItem key={index} className="pl-2 md:pl-4 basis-1/2 md:basis-1/4">
                  <CategoryCard category={category} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
          
          <div className="md:hidden text-center">
            <Link 
              to="/shop" 
              className="inline-flex items-center text-primary hover:text-primary/80 font-medium transition-colors"
            >
              View All Products
              <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};