
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { LogOut, Settings, User, ShoppingCart, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navigation = () => {
  const { user, profile, signOut } = useAuth();
  const { totalItems } = useCart();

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
            <h1 className="text-xl font-bold text-primary">Urembo Hub</h1>
          </Link>
          
          {user && profile && (
            <nav className="hidden md:flex items-center space-x-4">
              <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
              {profile.role === 'client' && (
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
              {profile.role === 'vendor' && (
                <>
                  <Link to="/services" className="text-sm font-medium hover:text-primary transition-colors">
                    Services
                  </Link>
                  <Link to="/appointments" className="text-sm font-medium hover:text-primary transition-colors">
                    Appointments
                  </Link>
                  <Link to="/payments" className="text-sm font-medium hover:text-primary transition-colors">
                    Payments
                  </Link>
                </>
              )}
              {profile.role === 'manufacturer' && (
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
              {profile.role === 'retailer' && (
                <>
                  <Link to="/products" className="text-sm font-medium hover:text-primary transition-colors">
                    Products
                  </Link>
                  <Link to="/orders" className="text-sm font-medium hover:text-primary transition-colors">
                    Orders
                  </Link>
                  <Link to="/payments" className="text-sm font-medium hover:text-primary transition-colors">
                    Payments
                  </Link>
                </>
              )}
              {profile.role === 'admin' && (
                <>
                  <Link to="/users" className="text-sm font-medium hover:text-primary transition-colors">
                    Users
                  </Link>
                  <Link to="/analytics" className="text-sm font-medium hover:text-primary transition-colors">
                    Analytics
                  </Link>
                </>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {/* Public Shop & Cart - Always Visible */}
          <Link to="/shop">
            <Button variant="ghost" size="sm">
              <Store className="h-4 w-4 mr-2" />
              Shop
            </Button>
          </Link>
          
          <Link to="/checkout" className="relative">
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

          {/* Auth Section */}
          {user && profile ? (
            <>
              <Badge variant={getRoleBadgeVariant(profile.role)} className="capitalize">
                {profile.role}
              </Badge>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
                      <AvatarFallback>{getInitials(profile.full_name)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{profile.full_name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{profile.email}</p>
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
