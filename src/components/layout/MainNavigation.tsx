import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';
import { 
  Home, 
  ShoppingBag, 
  Calendar, 
  HandHeart, 
  Mail
} from 'lucide-react';

export const MainNavigation: React.FC = () => {
  const navigationItems = [
    {
      name: 'Home',
      href: '/',
      icon: <Home className="h-4 w-4" />
    },
    {
      name: 'Shop',
      href: '/shop',
      icon: <ShoppingBag className="h-4 w-4" />
    },
    {
      name: 'Book a Service',
      href: '/services',
      icon: <Calendar className="h-4 w-4" />
    },
    {
      name: 'Contact Us',
      href: '/contact',
      icon: <Mail className="h-4 w-4" />
    },
    {
      name: 'Partner with Us',
      href: '/auth',
      icon: <HandHeart className="h-4 w-4" />
    }
  ];


  return (
    <nav className="sticky top-16 z-40 w-full bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <NavigationMenu className="w-full max-w-none">
          <NavigationMenuList className="flex items-center justify-center space-x-1 w-full h-12">
            {navigationItems.map((item) => (
              <NavigationMenuItem key={item.name}>
                <Link to={item.href}>
                  <Button 
                    variant="ghost" 
                    className="flex items-center space-x-2 h-10 px-4 hover:bg-accent hover:text-accent-foreground"
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Button>
                </Link>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </nav>
  );
};