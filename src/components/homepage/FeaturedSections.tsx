import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, Star, MapPin, Clock, DollarSign, Users, Building, Package } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { useProducts } from '@/hooks/useProducts';
import { useServices } from '@/hooks/useServices';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

export const FeaturedSections = () => {
  const { featuredItems } = useCMS();
  const { products } = useProducts();
  const { services, fetchServices } = useServices();
  const [vendors, setVendors] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchVendors = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, business_name, role, business_description')
        .in('role', ['vendor', 'retailer', 'manufacturer'])
        .eq('is_verified', true);
      
      setVendors(data || []);
    };
    
    fetchVendors();
    fetchServices(); // Fetch all services for featured display
  }, [fetchServices]);

  const activeFeaturedItems = featuredItems.filter(item => item.is_active)
    .sort((a, b) => a.position - b.position);

  const featuredProducts = activeFeaturedItems
    .filter(item => item.item_type === 'product')
    .map(item => products.find(p => p.id === item.item_id))
    .filter(Boolean)
    .slice(0, 8);

  const featuredServices = activeFeaturedItems
    .filter(item => item.item_type === 'service')
    .map(item => services.find(s => s.id === item.item_id))
    .filter(Boolean)
    .slice(0, 8);

  const featuredVendors = activeFeaturedItems
    .filter(item => ['vendor', 'retailer', 'manufacturer'].includes(item.item_type))
    .map(item => vendors.find(v => v.id === item.item_id))
    .filter(Boolean)
    .slice(0, 8);

  const formatPrice = (price: number, currency: string = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : 'KES',
    }).format(price);
  };

  const ProductCard = ({ product }: { product: any }) => (
    <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 flex-shrink-0 w-64">
      <div className="aspect-square overflow-hidden rounded-t-lg">
        <img
          src={product.image_url || '/placeholder.svg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm mb-2 line-clamp-2">{product.name}</h3>
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="font-bold text-primary">{formatPrice(product.price, product.currency)}</span>
          <div className="flex items-center text-xs text-muted-foreground">
            <Package className="h-3 w-3 mr-1" />
            {product.stock_quantity} left
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const ServiceCard = ({ service }: { service: any }) => (
    <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 flex-shrink-0 w-64">
      <div className="aspect-square overflow-hidden rounded-t-lg">
        <img
          src={service.image_url || '/placeholder.svg'}
          alt={service.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm mb-2 line-clamp-2">{service.name}</h3>
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{service.description}</p>
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-primary">{formatPrice(service.price, service.currency)}</span>
          <div className="flex items-center text-xs text-muted-foreground">
            <Clock className="h-3 w-3 mr-1" />
            {service.duration_minutes}min
          </div>
        </div>
        <div className="flex items-center text-xs text-muted-foreground">
          <Star className="h-3 w-3 mr-1 text-yellow-400 fill-current" />
          4.8 (120 reviews)
        </div>
      </CardContent>
    </Card>
  );

  const VendorCard = ({ vendor }: { vendor: any }) => (
    <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 flex-shrink-0 w-64">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            {vendor.role === 'vendor' ? <Users className="h-6 w-6 text-primary" /> : 
             vendor.role === 'retailer' ? <Building className="h-6 w-6 text-primary" /> : 
             <Package className="h-6 w-6 text-primary" />}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{vendor.business_name || vendor.full_name}</h3>
            <Badge variant="secondary" className="text-xs capitalize">
              {vendor.role}
            </Badge>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mb-4 line-clamp-3">
          {vendor.business_description || `Professional ${vendor.role} offering quality services`}
        </p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center">
            <Star className="h-3 w-3 mr-1 text-yellow-400 fill-current" />
            4.9 (85 reviews)
          </div>
          <div className="flex items-center">
            <MapPin className="h-3 w-3 mr-1" />
            Nairobi
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const FeaturedSection = ({ 
    title, 
    items, 
    CardComponent, 
    viewAllLink, 
    icon 
  }: { 
    title: string; 
    items: any[]; 
    CardComponent: React.ComponentType<{ [key: string]: any }>; 
    viewAllLink: string;
    icon: React.ReactNode;
  }) => {
    if (items.length === 0) return null;

    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {icon}
            <h2 className="text-2xl font-bold">{title}</h2>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to={viewAllLink}>
              View All
              <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <div className="flex space-x-4 pb-4">
            {items.map((item, index) => (
              <CardComponent key={item.id || index} {...{ [title.toLowerCase().includes('product') ? 'product' : title.toLowerCase().includes('service') ? 'service' : 'vendor']: item }} />
            ))}
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-12">
      <FeaturedSection
        title="Featured Products"
        items={featuredProducts}
        CardComponent={ProductCard}
        viewAllLink="/shop"
        icon={<Package className="h-6 w-6 text-primary" />}
      />
      
      <FeaturedSection
        title="Featured Services"
        items={featuredServices}
        CardComponent={ServiceCard}
        viewAllLink="/services"
        icon={<Star className="h-6 w-6 text-primary" />}
      />
      
      <FeaturedSection
        title="Top Partners"
        items={featuredVendors}
        CardComponent={VendorCard}
        viewAllLink="/browse"
        icon={<Building className="h-6 w-6 text-primary" />}
      />
    </div>
  );
};