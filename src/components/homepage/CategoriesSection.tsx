import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Scissors, 
  Palette, 
  Sparkles, 
  Heart, 
  ShoppingBag, 
  Package,
  Shirt,
  Watch,
  Gem,
  Briefcase,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useCMS } from '@/hooks/useCMS';

export const CategoriesSection = () => {
  const { categories, loading } = useCMS();
  
  const serviceCategories = categories
    .filter(cat => cat.category_type === 'service' && cat.is_active)
    .sort((a, b) => a.position - b.position)
    .map(cat => ({
      name: cat.title,
      image: cat.image_url,
      href: `/category/${cat.title.toLowerCase().replace(/\s+/g, '-')}`,
      count: `${cat.provider_count}+ provider${cat.provider_count !== 1 ? 's' : ''}`
    }));

  const productCategories = categories
    .filter(cat => cat.category_type === 'product' && cat.is_active)
    .sort((a, b) => a.position - b.position)
    .map(cat => ({
      name: cat.title,
      image: cat.image_url,
      href: `/category/${cat.title.toLowerCase().replace(/\s+/g, '-')}`,
      count: `${cat.provider_count}+ product${cat.provider_count !== 1 ? 's' : ''}`
    }));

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

  return (
    <div className="space-y-12">
      {/* Services Categories */}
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
            {serviceCategories.map((category, index) => (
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

      {/* Products Categories */}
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
            {productCategories.map((category, index) => (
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
    </div>
  );
};