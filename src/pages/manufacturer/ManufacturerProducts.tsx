
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Search, Edit, Trash2, Package, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';

const ManufacturerProducts = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const products = [
    {
      id: 'PROD-001',
      name: 'Hydrating Face Moisturizer',
      sku: 'HFM-001',
      category: 'Skincare',
      stock: 450,
      price: 24.99,
      wholesale: 18.74,
      status: 'active',
      orders: 125,
    },
    {
      id: 'PROD-002',
      name: 'Vitamin C Serum',
      sku: 'VCS-002',
      category: 'Skincare',
      stock: 320,
      price: 34.99,
      wholesale: 26.24,
      status: 'active',
      orders: 89,
    },
    {
      id: 'PROD-003',
      name: 'Exfoliating Face Mask',
      sku: 'EFM-003',
      category: 'Skincare',
      stock: 156,
      price: 19.99,
      wholesale: 14.99,
      status: 'low_stock',
      orders: 67,
    },
    {
      id: 'PROD-004',
      name: 'Anti-Aging Night Cream',
      sku: 'ANC-004',
      category: 'Skincare',
      stock: 0,
      price: 49.99,
      wholesale: 37.49,
      status: 'out_of_stock',
      orders: 203,
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
      case 'low_stock':
        return <Badge variant="outline" className="text-yellow-600">Low Stock</Badge>;
      case 'out_of_stock':
        return <Badge variant="destructive">Out of Stock</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Product Management</h1>
          <p className="text-muted-foreground">
            Manage your product catalog and bulk operations
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Bulk Upload
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Operations</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Catalog</CardTitle>
              <CardDescription>
                Manage your product inventory and pricing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Button variant="outline">Filter</Button>
              </div>

              <div className="border rounded-lg">
                <div className="grid grid-cols-8 gap-4 p-4 font-medium text-sm border-b bg-muted/50">
                  <div className="col-span-2">Product</div>
                  <div>SKU</div>
                  <div>Stock</div>
                  <div>Retail Price</div>
                  <div>Wholesale</div>
                  <div>Status</div>
                  <div>Actions</div>
                </div>
                {filteredProducts.map((product) => (
                  <div key={product.id} className="grid grid-cols-8 gap-4 p-4 border-b last:border-b-0">
                    <div className="col-span-2">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                    </div>
                    <div className="text-sm">{product.sku}</div>
                    <div className="text-sm">{product.stock} units</div>
                    <div className="text-sm">${product.price}</div>
                    <div className="text-sm">${product.wholesale}</div>
                    <div>{getStatusBadge(product.status)}</div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Bulk Operations</CardTitle>
              <CardDescription>
                Perform bulk actions on your product catalog
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Bulk Price Update</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">
                      <Package className="mr-2 h-4 w-4" />
                      Update Prices
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Inventory Sync</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">
                      <Upload className="mr-2 h-4 w-4" />
                      Sync Stock
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Product Categories</CardTitle>
              <CardDescription>
                Manage your product categories and classifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Category Management</h3>
                <p className="text-muted-foreground">
                  Create and manage product categories for better organization
                </p>
                <Button className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ManufacturerProducts;
