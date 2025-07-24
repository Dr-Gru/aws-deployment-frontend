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

export const CategoriesSection = () => {
  const serviceCategories = [
    {
      name: 'Hair Services',
      icon: <Scissors className="h-6 w-6" />,
      color: 'bg-pink-100 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400',
      href: '/browse?category=hair',
      count: '150+ providers'
    },
    {
      name: 'Beauty & Makeup',
      icon: <Palette className="h-6 w-6" />,
      color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
      href: '/browse?category=beauty',
      count: '200+ providers'
    },
    {
      name: 'Spa & Wellness',
      icon: <Sparkles className="h-6 w-6" />,
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
      href: '/browse?category=spa',
      count: '80+ providers'
    },
    {
      name: 'Nail Care',
      icon: <Heart className="h-6 w-6" />,
      color: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
      href: '/browse?category=nails',
      count: '120+ providers'
    }
  ];

  const productCategories = [
    {
      name: 'Hair Products',
      icon: <Package className="h-6 w-6" />,
      color: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
      href: '/shop?category=hair',
      count: '1,000+ products'
    },
    {
      name: 'Skincare',
      icon: <Sparkles className="h-6 w-6" />,
      color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
      href: '/shop?category=skincare',
      count: '800+ products'
    },
    {
      name: 'Makeup',
      icon: <Palette className="h-6 w-6" />,
      color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
      href: '/shop?category=makeup',
      count: '1,200+ products'
    },
    {
      name: 'Accessories',
      icon: <Gem className="h-6 w-6" />,
      color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400',
      href: '/shop?category=accessories',
      count: '500+ products'
    }
  ];

  const CategoryCard = ({ category }: { category: any }) => (
    <Link to={category.href}>
      <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardContent className="p-6 text-center">
          <div className={`inline-flex p-4 rounded-2xl mb-4 transition-transform group-hover:scale-110 ${category.color}`}>
            {category.icon}
          </div>
          <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors">
            {category.name}
          </h3>
          <p className="text-sm text-muted-foreground">{category.count}</p>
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
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {serviceCategories.map((category, index) => (
            <CategoryCard key={index} category={category} />
          ))}
        </div>
        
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
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {productCategories.map((category, index) => (
            <CategoryCard key={index} category={category} />
          ))}
        </div>
        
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