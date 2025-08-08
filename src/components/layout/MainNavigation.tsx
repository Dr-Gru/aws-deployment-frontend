import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { 
  Home, 
  ShoppingBag, 
  Calendar, 
  HandHeart, 
  Mail,
  ChevronDown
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
    }
  ];

  const partnerOptions = [
    {
      name: 'Manufacturer',
      href: '/auth?role=manufacturer',
      description: 'Partner with us as a beauty product manufacturer'
    },
    {
      name: 'Retailer',
      href: '/auth?role=retailer',
      description: 'Join as a retail partner selling beauty products'
    },
    {
      name: 'Vendor',
      href: '/auth?role=vendor',
      description: 'Provide beauty and wellness services'
    }
  ];

  return (
    <nav className="w-full bg-card border-b border-border">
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
            
            {/* Partner with Us Dropdown */}
            <NavigationMenuItem className="relative">
              <NavigationMenuTrigger className="flex items-center space-x-2 h-10 px-4 bg-transparent hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground">
                <HandHeart className="h-4 w-4" />
                <span>Partner with Us</span>
              </NavigationMenuTrigger>
              <NavigationMenuContent className="min-w-[280px] md:min-w-[320px] bg-popover border border-border rounded-md shadow-lg z-[9999] p-0 absolute right-0 left-auto top-full opacity-100">
                <div className="p-4 space-y-3">
                  <div className="text-sm font-medium text-popover-foreground mb-3">
                    Join our marketplace
                  </div>
                  {partnerOptions.map((option) => (
                    <Link 
                      key={option.name}
                      to={option.href}
                      className="block p-3 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors border border-transparent hover:border-border"
                    >
                      <div className="font-medium text-sm text-popover-foreground">
                        {option.name}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {option.description}
                      </div>
                    </Link>
                  ))}
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </nav>
  );
};