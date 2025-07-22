import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Star, ShoppingCart, Heart } from 'lucide-react';

const Browse = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'skincare', label: 'Skincare' },
    { value: 'makeup', label: 'Makeup' },
    { value: 'haircare', label: 'Hair Care' },
    { value: 'services', label: 'Services' },
  ];

  const products = [
    {
      id: '1',
      name: 'Hydrating Facial Serum',
      vendor: 'Beauty Pro',
      price: 45.99,
      originalPrice: 59.99,
      rating: 4.8,
      reviews: 124,
      category: 'skincare',
      image: '/api/placeholder/300/300',
      discount: 25,
    },
    {
      id: '2',
      name: 'Professional Makeup Brush Set',
      vendor: 'Glamour Tools',
      price: 89.99,
      rating: 4.9,
      reviews: 87,
      category: 'makeup',
      image: '/api/placeholder/300/300',
    },
    {
      id: '3',
      name: 'Keratin Hair Treatment',
      vendor: 'Hair Excellence',
      price: 120.00,
      rating: 4.7,
      reviews: 56,
      category: 'services',
      image: '/api/placeholder/300/300',
    },
    {
      id: '4',
      name: 'Anti-Aging Night Cream',
      vendor: 'Skin Rejuvenation',
      price: 67.50,
      originalPrice: 85.00,
      rating: 4.6,
      reviews: 203,
      category: 'skincare',
      image: '/api/placeholder/300/300',
      discount: 20,
    },
    {
      id: '5',
      name: 'Volume Boost Shampoo',
      vendor: 'Hair Care Plus',
      price: 24.99,
      rating: 4.5,
      reviews: 91,
      category: 'haircare',
      image: '/api/placeholder/300/300',
    },
    {
      id: '6',
      name: 'Full Facial Package',
      vendor: 'Spa Paradise',
      price: 150.00,
      rating: 4.9,
      reviews: 45,
      category: 'services',
      image: '/api/placeholder/300/300',
    },
  ];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.vendor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Browse Products & Services</h1>
        <p className="text-muted-foreground">Discover amazing beauty products and professional services</p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search products, services, or vendors..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          Showing {filteredProducts.length} results
        </p>
        <Select defaultValue="featured">
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Featured</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Product Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
            <div className="relative">
              <div className="aspect-square bg-muted flex items-center justify-center">
                <ShoppingCart className="h-12 w-12 text-muted-foreground" />
              </div>
              {product.discount && (
                <Badge className="absolute top-2 left-2 bg-red-500">
                  -{product.discount}%
                </Badge>
              )}
              <Button
                size="icon"
                variant="outline"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Heart className="h-4 w-4" />
              </Button>
            </div>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <CardDescription>by {product.vendor}</CardDescription>
                </div>
                <Badge variant="outline" className="capitalize">
                  {product.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-current text-yellow-500" />
                    <span className="ml-1 text-sm font-medium">{product.rating}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">({product.reviews})</span>
                </div>
                <div className="text-right">
                  {product.originalPrice && (
                    <p className="text-sm text-muted-foreground line-through">
                      ${product.originalPrice}
                    </p>
                  )}
                  <p className="text-lg font-bold">${product.price}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="icon">
                  <Heart className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold mb-2">No products found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default Browse;