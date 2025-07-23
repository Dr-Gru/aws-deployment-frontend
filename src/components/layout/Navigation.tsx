
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { LogOut, Settings, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navigation = () => {
  const { user, profile, signOut } = useAuth();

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
                <Link to="/browse" className="text-sm font-medium hover:text-primary transition-colors">
                  Browse
                </Link>
              )}
              {profile.role === 'vendor' && (
                <Link to="/products" className="text-sm font-medium hover:text-primary transition-colors">
                  Products
                </Link>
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
                  <Link to="/inventory" className="text-sm font-medium hover:text-primary transition-colors">
                    Inventory
                  </Link>
                  <Link to="/appointments" className="text-sm font-medium hover:text-primary transition-colors">
                    Appointments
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

        {user && profile ? (
          <div className="flex items-center space-x-4">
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
          </div>
        ) : (
          <Link to="/auth">
            <Button>Sign In</Button>
          </Link>
        )}
      </div>
    </header>
  );
};
