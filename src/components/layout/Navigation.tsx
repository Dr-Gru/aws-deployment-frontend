
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/hooks/useCart';
import { useNotifications } from '@/hooks/useNotifications';
import { DynamicLogo } from '@/components/branding/DynamicLogo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { LogOut, Settings, User, ShoppingCart, Store, Search, Video, Bell, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export const Navigation = () => {
  const { user, userProfile, signOut } = useAuth();
  const { totalItems } = useCart();
  const { unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      // Fetch notifications when user is logged in
    }
  }, [user]);

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'vendor': return 'default';
      case 'retailer': return 'secondary';
      case 'manufacturer': return 'outline';
      default: return 'outline';
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center space-x-6">
          <Link to="/" className="flex items-center space-x-2">
            <DynamicLogo type="main_logo" className="h-8 max-w-[120px]" alt="Urembo Hub" />
          </Link>
          
          {/* Desktop Navigation */}
          {user && userProfile && (
            <nav className="hidden lg:flex items-center space-x-4">
              {/* Only show dashboard link for approved users or non-business users */}
              {(userProfile.onboarding_status === 'approved' || !['vendor', 'retailer', 'manufacturer'].includes(userProfile.role)) && (
                <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                  Dashboard
                </Link>
              )}
              
              {/* Common Links for All Users */}
              <Link to="/search" className="text-sm font-medium hover:text-primary transition-colors">
                Search
              </Link>
              <Link to="/live-shopping" className="text-sm font-medium hover:text-primary transition-colors">
                Live Shopping
              </Link>
              
              {/* Role-Specific Navigation */}
              {userProfile.role === 'client' && (
                <>
                  <Link to="/browse" className="text-sm font-medium hover:text-primary transition-colors">
                    Browse
                  </Link>
                  <Link to="/services" className="text-sm font-medium hover:text-primary transition-colors">
                    Services
                  </Link>
                  <Link to="/appointments" className="text-sm font-medium hover:text-primary transition-colors">
                    My Appointments
                  </Link>
                </>
              )}
              
              {userProfile.role === 'vendor' && (
                <>
                  <Link to="/vendor/services" className="text-sm font-medium hover:text-primary transition-colors">
                    My Services
                  </Link>
                  <Link to="/vendor/schedule" className="text-sm font-medium hover:text-primary transition-colors">
                    Schedule
                  </Link>
                  <Link to="/appointments" className="text-sm font-medium hover:text-primary transition-colors">
                    Appointments
                  </Link>
                  <Link to="/staff" className="text-sm font-medium hover:text-primary transition-colors">
                    Staff
                  </Link>
                </>
              )}
              
              {userProfile.role === 'retailer' && (
                <>
                  <Link to="/products" className="text-sm font-medium hover:text-primary transition-colors">
                    My Products
                  </Link>
                  <Link to="/orders" className="text-sm font-medium hover:text-primary transition-colors">
                    Orders
                  </Link>
                </>
              )}
              
              {userProfile.role === 'manufacturer' && (
                <>
                  <Link to="/manufacturer/products" className="text-sm font-medium hover:text-primary transition-colors">
                    Products
                  </Link>
                  <Link to="/manufacturer/orders" className="text-sm font-medium hover:text-primary transition-colors">
                    Orders
                  </Link>
                  <Link to="/manufacturer/payments" className="text-sm font-medium hover:text-primary transition-colors">
                    Payments
                  </Link>
                </>
              )}
              
              {userProfile.role === 'admin' && (
                <>
                  <Link to="/admin/users" className="text-sm font-medium hover:text-primary transition-colors">
                    Users
                  </Link>
                  <Link to="/admin/analytics" className="text-sm font-medium hover:text-primary transition-colors">
                    Analytics
                  </Link>
                  <Link to="/admin/settings" className="text-sm font-medium hover:text-primary transition-colors">
                    Settings
                  </Link>
                </>
              )}
            </nav>
          )}
          
          {/* Public Navigation for Non-Authenticated Users */}
          {!user && (
            <nav className="hidden lg:flex items-center space-x-4">
              <Link to="/browse" className="text-sm font-medium hover:text-primary transition-colors">
                Browse
              </Link>
              <Link to="/services" className="text-sm font-medium hover:text-primary transition-colors">
                Services
              </Link>
              <Link to="/search" className="text-sm font-medium hover:text-primary transition-colors">
                Search
              </Link>
              <Link to="/live-shopping" className="text-sm font-medium hover:text-primary transition-colors">
                Live Shopping
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {/* Public Shop & Cart - Always Visible */}
          <Link to="/shop">
            <Button variant="ghost" size="sm" className="hidden sm:flex">
              <Store className="h-4 w-4 mr-2" />
              Shop
            </Button>
          </Link>
          
          {/* Quick Action Icons for Mobile */}
          <Link to="/search" className="lg:hidden">
            <Button variant="ghost" size="sm">
              <Search className="h-4 w-4" />
            </Button>
          </Link>
          
          <Link to="/live-shopping" className="lg:hidden">
            <Button variant="ghost" size="sm">
              <Video className="h-4 w-4" />
            </Button>
          </Link>
          
          <Link to="/cart" className="relative">
            <Button variant="ghost" size="sm">
              <ShoppingCart className="h-4 w-4" />
              {totalItems > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {totalItems}
                </Badge>
              )}
            </Button>
          </Link>

          {/* Notifications Bell - Only for Authenticated Users */}
          {user && (
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>
          )}

          {/* Mobile Menu Toggle */}
          {user && (
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="lg:hidden">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetHeader>
                  <SheetTitle>Navigation</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col space-y-4 mt-6">
                  {/* Only show dashboard link for approved users or non-business users */}
                  {(userProfile?.onboarding_status === 'approved' || !['vendor', 'retailer', 'manufacturer'].includes(userProfile?.role || '')) && (
                    <Link 
                      to="/dashboard" 
                      className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  )}
                  
                  {userProfile?.role === 'client' && (
                    <>
                      <Link to="/browse" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        Browse
                      </Link>
                      <Link to="/services" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        Services
                      </Link>
                      <Link to="/appointments" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        My Appointments
                      </Link>
                    </>
                  )}
                  
                  {userProfile?.role === 'vendor' && (
                    <>
                      <Link to="/vendor/services" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        My Services
                      </Link>
                      <Link to="/vendor/schedule" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        Schedule
                      </Link>
                      <Link to="/appointments" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        Appointments
                      </Link>
                      <Link to="/staff" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        Staff
                      </Link>
                    </>
                  )}
                  
                  {userProfile?.role === 'retailer' && (
                    <>
                      <Link to="/products" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        My Products
                      </Link>
                      <Link to="/orders" className="text-sm font-medium hover:text-primary transition-colors p-2 hover:bg-muted rounded" onClick={() => setMobileMenuOpen(false)}>
                        Orders
                      </Link>
                    </>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          )}

          {/* Auth Section */}
          {user && userProfile ? (
            <>
              <Badge variant={getRoleBadgeVariant(userProfile.role)} className="capitalize">
                {userProfile.role}
              </Badge>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={userProfile.avatar_url} alt={userProfile.full_name} />
                      <AvatarFallback>{getInitials(userProfile.full_name)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{userProfile.full_name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{userProfile.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/settings" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
