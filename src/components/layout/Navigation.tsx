import React, { useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Home, 
  ShoppingBag, 
  Calendar, 
  Search,
  Bell,
  Menu,
  User,
  Settings,
  LogOut,
  Zap
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/hooks/useCart';
import { useNotifications } from '@/hooks/useNotifications';
import { DynamicLogo } from '@/components/branding/DynamicLogo';

export const Navigation: React.FC = () => {
  const location = useLocation();
  const { user, signOut, userProfile } = useAuth();
  const { totalItems } = useCart();
  const { unreadCount } = useNotifications();
  
  const getRoleBadgeVariant = useCallback((role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'vendor': return 'default';
      case 'retailer': return 'secondary';
      case 'manufacturer': return 'outline';
      case 'client': return 'default';
      default: return 'default';
    }
  }, []);

  const getInitials = useCallback((name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }, []);

  const navigationItems = useMemo(() => {
    const baseItems = [
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: <Home className="h-4 w-4" />
      },
      {
        name: 'Search',
        href: '/search',
        icon: <Search className="h-4 w-4" />
      },
      {
        name: 'Live Shopping',
        href: '/live-shopping',
        icon: <Zap className="h-4 w-4" />
      }
    ];

    // Add role-specific navigation items
    if (userProfile?.role === 'client') {
      baseItems.push({
        name: 'My Services',
        href: '/services',
        icon: <Calendar className="h-4 w-4" />
      });
    } else if (userProfile?.role === 'vendor') {
      baseItems.push({
        name: 'My Services',
        href: '/vendor/services',
        icon: <Calendar className="h-4 w-4" />
      });
    } else if (userProfile?.role === 'retailer') {
      baseItems.push({
        name: 'Products',
        href: '/products',
        icon: <ShoppingBag className="h-4 w-4" />
      });
    } else if (userProfile?.role === 'manufacturer') {
      baseItems.push({
        name: 'Products',
        href: '/manufacturer/products',
        icon: <ShoppingBag className="h-4 w-4" />
      });
    } else if (userProfile?.role === 'admin') {
      baseItems.push({
        name: 'Management',
        href: '/admin',
        icon: <Settings className="h-4 w-4" />
      });
    }

    return baseItems;
  }, [userProfile?.role]);

  const isActivePath = useCallback((path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  }, [location.pathname]);

  if (!user) {
    // For non-authenticated users, show simplified navigation  
    return (
      <header className="sticky top-0 z-50 w-full bg-background border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/">
              <DynamicLogo type="main_logo" className="h-8 w-auto" alt="Urembo Hub" />
            </Link>
            
            <div className="flex items-center space-x-4">
              <Button size="sm" asChild>
                <Link to="/auth">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-background border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <DynamicLogo type="main_logo" className="h-8 w-auto" alt="Urembo Hub" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const isActive = isActivePath(item.href);
              return (
                <Link key={item.name} to={item.href}>
                  <Button 
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {/* Shop Icon */}
            <Link to="/cart" className="relative hidden md:flex">
              <Button variant="ghost" size="sm" className="relative">
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center text-xs p-0">
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Mobile Quick Actions */}
            <div className="flex md:hidden items-center space-x-2">
              <Link to="/search">
                <Button variant="ghost" size="sm">
                  <Search className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/live-shopping">
                <Button variant="ghost" size="sm">
                  <Zap className="h-5 w-5" />
                </Button>
              </Link>
            </div>

            {/* Notifications */}
            <Link to="/notifications" className="relative">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center text-xs p-0">
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Mobile Navigation */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <nav className="flex flex-col space-y-4 mt-8">
                  {navigationItems.map((item) => {
                    const isActive = isActivePath(item.href);
                    return (
                      <Link key={item.name} to={item.href}>
                        <Button 
                          variant={isActive ? "default" : "ghost"}
                          className="w-full justify-start"
                        >
                          {item.icon}
                          <span className="ml-2">{item.name}</span>
                        </Button>
                      </Link>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                    <AvatarFallback className="text-xs">
                      {getInitials(user?.user_metadata?.full_name || user?.email)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium text-sm">
                      {user?.user_metadata?.full_name || 'User'}
                    </p>
                    <p className="w-[200px] truncate text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                    {userProfile?.role && (
                      <Badge variant={getRoleBadgeVariant(userProfile.role)} className="w-fit text-xs">
                        {userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1)}
                      </Badge>
                    )}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer" onClick={signOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};