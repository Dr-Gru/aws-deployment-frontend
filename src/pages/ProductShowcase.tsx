import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useRoleBasedProducts } from '@/hooks/useRoleBasedProducts';
import { useProducts } from '@/hooks/useProducts';
import { Trash2, ShoppingCart, Package, Eye } from 'lucide-react';

const ProductShowcase = () => {
  const { user } = useAuth();
  const { 
    products: roleBasedProducts, 
    loading: roleBasedLoading,
    fetchClientProducts,
    fetchManufacturerProducts,
    fetchMyProducts 
  } = useRoleBasedProducts();
  
  const { deleteProduct } = useProducts();
  const [activeTab, setActiveTab] = useState('client-view');

  useEffect(() => {
    // Default to client view
    fetchClientProducts();
  }, [fetchClientProducts]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    switch (value) {
      case 'client-view':
        fetchClientProducts();
        break;
      case 'restock-view':
        fetchManufacturerProducts();
        break;
      case 'my-products':
        fetchMyProducts();
        break;
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      const success = await deleteProduct(productId);
      if (success) {
        // Refresh current view
        handleTabChange(activeTab);
      }
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'manufacturer': return 'secondary';
      case 'retailer': return 'default';
      case 'vendor': return 'outline';
      default: return 'secondary';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Product Visibility & Deletion Demo</h1>
        <p className="text-muted-foreground">
          Demonstrates role-based product filtering and consistent deletion behavior
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="client-view" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Client View
          </TabsTrigger>
          <TabsTrigger value="restock-view" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            Restock View
          </TabsTrigger>
          <TabsTrigger value="my-products" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            My Products
          </TabsTrigger>
        </TabsList>

        <div className="space-y-4">
          {/* Tab Descriptions */}
          <div className="bg-muted/50 p-4 rounded-lg">
            {activeTab === 'client-view' && (
              <div>
                <h3 className="font-semibold mb-2">Client View (Public Catalog)</h3>
                <p className="text-sm text-muted-foreground">
                  Only shows products created by retailers and vendors. Manufacturer products are hidden.
                </p>
              </div>
            )}
            {activeTab === 'restock-view' && (
              <div>
                <h3 className="font-semibold mb-2">Retailer Restock View</h3>
                <p className="text-sm text-muted-foreground">
                  Only shows manufacturer products available for wholesale/restock orders.
                </p>
              </div>
            )}
            {activeTab === 'my-products' && (
              <div>
                <h3 className="font-semibold mb-2">My Products Management</h3>
                <p className="text-sm text-muted-foreground">
                  Shows products you've created. Includes soft delete functionality.
                </p>
              </div>
            )}
          </div>

          {/* Products Display */}
          <TabsContent value={activeTab} className="space-y-4">
            {roleBasedLoading ? (
              <div className="text-center py-8">Loading products...</div>
            ) : roleBasedProducts.length === 0 ? (
              <div className="text-center py-8">
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-muted-foreground">
                  {activeTab === 'client-view' && 'No retailer or vendor products available.'}
                  {activeTab === 'restock-view' && 'No manufacturer products available for restock.'}
                  {activeTab === 'my-products' && 'You haven\'t created any products yet.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roleBasedProducts.map((product) => (
                  <Card key={product.id} className="relative">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg line-clamp-2">{product.name}</CardTitle>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant={getRoleBadgeVariant(product.created_by_role)}>
                              {product.created_by_role}
                            </Badge>
                            {product.category && (
                              <Badge variant="outline">{product.category}</Badge>
                            )}
                          </div>
                        </div>
                        {activeTab === 'my-products' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {product.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {product.description}
                          </p>
                        )}
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-semibold">
                            {product.currency} {product.price}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            Stock: {product.stock_quantity}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Created: {new Date(product.created_at).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          ID: {product.id.slice(0, 8)}...
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default ProductShowcase;