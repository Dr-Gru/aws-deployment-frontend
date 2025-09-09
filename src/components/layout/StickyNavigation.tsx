import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { DynamicLogo } from '@/components/branding/DynamicLogo';
import { 
  Home, 
  ShoppingBag, 
  Calendar, 
  Search,
  Video,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const StickyNavigation: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 100;
      setIsVisible(scrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigationItems = useMemo(() => [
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
      name: 'Services',
      href: '/services',
      icon: <Calendar className="h-4 w-4" />
    },
    {
      name: 'Search',
      href: '/search',
      icon: <Search className="h-4 w-4" />
    },
    {
      name: 'Live Shopping',
      href: '/live-shopping',
      icon: <Video className="h-4 w-4" />
    }
  ], []);

  const isActiveRoute = useCallback((href: string) => {
    return location.pathname === href || 
           (href !== '/' && location.pathname.startsWith(href));
  }, [location.pathname]);

  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-transform duration-300",
        isVisible ? "translate-y-0" : "-translate-y-full"
      )}
    >
      <nav className="bg-background/95 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <DynamicLogo type="sticky_logo" className="h-8 w-auto max-w-[150px]" alt="Urembo Hub" />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navigationItems.map((item) => (
                <Link key={item.name} to={item.href}>
                  <Button 
                    variant={isActiveRoute(item.href) ? "default" : "ghost"}
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Button>
                </Link>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-border py-4">
              <div className="flex flex-col space-y-2">
                {navigationItems.map((item) => (
                  <Link 
                    key={item.name} 
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Button 
                      variant={isActiveRoute(item.href) ? "default" : "ghost"}
                      size="sm"
                      className="w-full justify-start flex items-center space-x-2"
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
};