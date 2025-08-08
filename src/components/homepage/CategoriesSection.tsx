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

export const CategoriesSection = () => {
  const serviceCategories = [
    {
      name: 'Hair Services',
      image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop&auto=format',
      color: 'bg-pink-100 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400',
      href: '/category/beauty',
      count: '150+ providers'
    },
    {
      name: 'Beauty & Makeup',
      image: 'https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=400&h=300&fit=crop&auto=format',
      color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
      href: '/category/beauty',
      count: '200+ providers'
    },
    {
      name: 'Spa & Wellness',
      image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop&auto=format',
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
      href: '/category/fitness',
      count: '80+ providers'
    },
    {
      name: 'Nail Care',
      image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=400&h=300&fit=crop&auto=format',
      color: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
      href: '/category/beauty',
      count: '120+ providers'
    }
  ];

  const productCategories = [
    {
      name: 'Hair Products',
      image: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=400&h=300&fit=crop&auto=format',
      color: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
      href: '/shop?category=hair',
      count: '1,000+ products'
    },
    {
      name: 'Skincare',
      image: 'https://images.unsplash.com/photo-1556229010-8c5217ac6588?w=400&h=300&fit=crop&auto=format',
      color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
      href: '/shop?category=skincare',
      count: '800+ products'
    },
    {
      name: 'Makeup',
      image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop&auto=format',
      color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
      href: '/shop?category=makeup',
      count: '1,200+ products'
    },
    {
      name: 'Accessories',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=300&fit=crop&auto=format',
      color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400',
      href: '/shop?category=accessories',
      count: '500+ products'
    }
  ];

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
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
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