import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Percent, ShoppingCart, Star, Filter, Search, Grid, List } from 'lucide-react';
import { useFlashSales } from '@/hooks/useFlashSales';
import { formatPrice } from '@/utils/formatPrice';

export default function FlashSales() {
  const { getActiveFlashSales, loading } = useFlashSales();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const flashSales = getActiveFlashSales();

  const filteredSales = flashSales.filter(sale => {
    const matchesSearch = sale.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sale.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (categoryFilter === 'all') return matchesSearch;
    // Add category filtering logic here based on your data structure
    return matchesSearch;
  });

  const sortedSales = [...filteredSales].sort((a, b) => {
    switch (sortBy) {
      case 'discount':
        return b.discount_value - a.discount_value;
      case 'ending_soon':
        return new Date(a.end_date).getTime() - new Date(b.end_date).getTime();
      case 'price_low':
        const aPrice = a.items?.[0]?.sale_price || 0;
        const bPrice = b.items?.[0]?.sale_price || 0;
        return aPrice - bPrice;
      case 'price_high':
        const aPriceHigh = a.items?.[0]?.sale_price || 0;
        const bPriceHigh = b.items?.[0]?.sale_price || 0;
        return bPriceHigh - aPriceHigh;
      default: // newest
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const calculateTimeLeft = (endDate: string) => {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const distance = end - now;

    if (distance <= 0) return 'Expired';

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  const FlashSaleCard = ({ sale }: { sale: any }) => {
    const firstItem = sale.items?.[0];
    const originalPrice = firstItem?.original_price || 100;
    const salePrice = firstItem?.sale_price || originalPrice * (1 - sale.discount_value / 100);
    const timeLeft = calculateTimeLeft(sale.end_date);
    
    return (
      <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
        <div className="relative overflow-hidden">
          <img 
            src={sale.image_url || "/api/placeholder/400/300"} 
            alt={sale.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3">
            <Badge className="bg-red-500 text-white">
              <Percent className="h-3 w-3 mr-1" />
              {sale.discount_value}% OFF
            </Badge>
          </div>
          <div className="absolute top-3 right-3 bg-black/60 text-white px-2 py-1 rounded text-xs">
            <Clock className="h-3 w-3 inline mr-1" />
            {timeLeft}
          </div>
          {sale.stock_remaining && sale.stock_remaining <= 10 && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="destructive" className="text-xs">
                Only {sale.stock_remaining} left!
              </Badge>
            </div>
          )}
        </div>

        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                {sale.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {sale.partner?.business_name}
              </p>
            </div>
            <div className="flex items-center gap-1 ml-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm">4.8</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {sale.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {sale.description}
            </p>
          )}

          {firstItem && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-red-600">
                      {formatPrice(salePrice)}
                    </span>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(originalPrice)}
                    </span>
                  </div>
                  <div className="text-sm text-green-600 font-medium">
                    Save {formatPrice(originalPrice - salePrice)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {sale.items && sale.items.length > 1 && (
            <div className="text-sm text-muted-foreground">
              +{sale.items.length - 1} more items in this sale
            </div>
          )}

          <Button className="w-full group-hover:bg-red-500 group-hover:border-red-500 transition-colors">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Shop Flash Sale
          </Button>
        </CardContent>
      </Card>
    );
  };

  const FlashSaleListItem = ({ sale }: { sale: any }) => {
    const firstItem = sale.items?.[0];
    const originalPrice = firstItem?.original_price || 100;
    const salePrice = firstItem?.sale_price || originalPrice * (1 - sale.discount_value / 100);
    const timeLeft = calculateTimeLeft(sale.end_date);
    
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="relative w-24 h-24 flex-shrink-0">
              <img 
                src={sale.image_url || "/api/placeholder/200/200"} 
                alt={sale.title}
                className="w-full h-full object-cover rounded"
              />
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs">
                {sale.discount_value}%
              </Badge>
            </div>
            
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{sale.title}</h3>
                  <p className="text-sm text-muted-foreground">{sale.partner?.business_name}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-red-600">
                      {formatPrice(salePrice)}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(originalPrice)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {timeLeft}
                  </div>
                </div>
              </div>
              
              {sale.description && (
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {sale.description}
                </p>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {sale.stock_remaining && (
                    <span>{sale.stock_remaining} left</span>
                  )}
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span>4.8</span>
                  </div>
                </div>
                <Button size="sm">
                  <ShoppingCart className="h-3 w-3 mr-1" />
                  Shop Now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-red-600">⚡ Flash Sales</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Limited-time deals with incredible discounts. Don't miss out on these exclusive offers!
          </p>
        </div>

        {/* Filters and Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex gap-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search flash sales..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="fashion">Fashion</SelectItem>
                <SelectItem value="home">Home & Garden</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 items-center">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="discount">Highest Discount</SelectItem>
                <SelectItem value="ending_soon">Ending Soon</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {sortedSales.length} of {flashSales.length} flash sales
          </span>
          <span>
            {sortedSales.filter(sale => calculateTimeLeft(sale.end_date) !== 'Expired').length} active deals
          </span>
        </div>

        {/* Flash Sales Grid/List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading flash sales...</p>
          </div>
        ) : sortedSales.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2">No Flash Sales Found</h3>
              <p className="text-muted-foreground">
                {searchTerm ? 'Try adjusting your search terms' : 'Check back later for exciting flash deals!'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
          }>
            {sortedSales.map((sale) => 
              viewMode === 'grid' ? (
                <FlashSaleCard key={sale.id} sale={sale} />
              ) : (
                <FlashSaleListItem key={sale.id} sale={sale} />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}