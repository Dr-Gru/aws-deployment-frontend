
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Package, 
  Upload, 
  Download, 
  DollarSign, 
  BarChart3,
  Filter,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { useManufacturerProducts } from '@/hooks/useManufacturerProducts';
import { BulkPriceUpdateModal } from '@/components/products/BulkPriceUpdateModal';
import { InventorySyncModal } from '@/components/products/InventorySyncModal';
import { CategoryManagementModal } from '@/components/products/CategoryManagementModal';
import { BulkUploadModal } from '@/components/products/BulkUploadModal';
import { ProductFormModal } from '@/components/products/ProductFormModal';

const ManufacturerProducts = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [qcFilter, setQcFilter] = useState<string>('all');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  
  // Modal states
  const [bulkPriceModalOpen, setBulkPriceModalOpen] = useState(false);
  const [inventorySyncModalOpen, setInventorySyncModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [bulkUploadModalOpen, setBulkUploadModalOpen] = useState(false);
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);

  const {
    products,
    categories,
    loading,
    bulkUpdatePrices,
    bulkUpdateStock,
    updateQCStatus,
    generateCSVTemplate,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchProducts,
  } = useManufacturerProducts();

  const handleProductsRefresh = () => {
    fetchProducts();
  };

  const getStatusBadge = (product: any) => {
    if (product.stock_quantity === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (product.stock_quantity < 50) {
      return <Badge variant="outline" className="text-yellow-600">Low Stock</Badge>;
    } else if (product.is_active) {
      return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
    } else {
      return <Badge variant="outline">Inactive</Badge>;
    }
  };

  const getQCBadge = (qc_status: string) => {
    switch (qc_status) {
      case 'passed':
        return <Badge variant="default" className="bg-green-100 text-green-800">
          <CheckCircle className="mr-1 h-3 w-3" />
          Passed
        </Badge>;
      case 'rejected':
        return <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>;
      case 'pending':
      default:
        return <Badge variant="outline" className="text-yellow-600">
          <Clock className="mr-1 h-3 w-3" />
          Pending
        </Badge>;
    }
  };

  const handleProductSelect = (productId: string, checked: boolean) => {
    if (checked) {
      setSelectedProducts(prev => [...prev, productId]);
    } else {
      setSelectedProducts(prev => prev.filter(id => id !== productId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProducts(filteredProducts.map(p => p.id));
    } else {
      setSelectedProducts([]);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && product.is_active && product.stock_quantity > 0) ||
      (statusFilter === 'low_stock' && product.stock_quantity > 0 && product.stock_quantity < 50) ||
      (statusFilter === 'out_of_stock' && product.stock_quantity === 0);
    
    const matchesQC = qcFilter === 'all' || product.qc_status === qcFilter;
    
    return matchesSearch && matchesStatus && matchesQC;
  });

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
          <Button variant="outline" onClick={generateCSVTemplate}>
            <Download className="mr-2 h-4 w-4" />
            Download Template
          </Button>
          <Button variant="outline" onClick={() => setBulkUploadModalOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Upload
          </Button>
          <Button onClick={() => setAddProductModalOpen(true)}>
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
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="low_stock">Low Stock</SelectItem>
                    <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={qcFilter} onValueChange={setQcFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="QC Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All QC</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="passed">Passed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedProducts.length > 0 && (
                <div className="mb-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">
                    {selectedProducts.length} products selected
                  </p>
                  <div className="flex space-x-2">
                    <Button size="sm" onClick={() => setBulkPriceModalOpen(true)}>
                      <DollarSign className="mr-1 h-4 w-4" />
                      Update Prices
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setInventorySyncModalOpen(true)}>
                      <BarChart3 className="mr-1 h-4 w-4" />
                      Update Stock
                    </Button>
                  </div>
                </div>
              )}

              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>QC Status</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          Loading products...
                        </TableCell>
                      </TableRow>
                    ) : filteredProducts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          No products found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedProducts.includes(product.id)}
                              onCheckedChange={(checked) => handleProductSelect(product.id, checked as boolean)}
                            />
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-muted-foreground">{product.category}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm">{product.sku || 'N/A'}</TableCell>
                          <TableCell>{product.stock_quantity} units</TableCell>
                          <TableCell>${product.price}</TableCell>
                          <TableCell>{getQCBadge(product.qc_status)}</TableCell>
                          <TableCell>{getStatusBadge(product)}</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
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
                    <CardDescription>
                      Update prices for multiple products at once
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setBulkPriceModalOpen(true)}
                    >
                      <DollarSign className="mr-2 h-4 w-4" />
                      Update Prices
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Inventory Sync</CardTitle>
                    <CardDescription>
                      Sync stock levels across distribution points
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setInventorySyncModalOpen(true)}
                    >
                      <BarChart3 className="mr-2 h-4 w-4" />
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
              <CardTitle className="flex items-center justify-between">
                Product Categories
                <Button onClick={() => setCategoryModalOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              </CardTitle>
              <CardDescription>
                Manage your product categories and classifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No Categories Yet</h3>
                  <p className="text-muted-foreground">
                    Create your first category to organize your products
                  </p>
                  <Button 
                    className="mt-4"
                    onClick={() => setCategoryModalOpen(true)}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Category
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categories.map((category) => (
                    <Card key={category.id}>
                      <CardHeader>
                        <CardTitle className="text-lg">{category.name}</CardTitle>
                        {category.description && (
                          <CardDescription>{category.description}</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-between items-center">
                          <p className="text-sm text-muted-foreground">
                            Created: {new Date(category.created_at).toLocaleDateString()}
                          </p>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setCategoryModalOpen(true)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <BulkPriceUpdateModal
        isOpen={bulkPriceModalOpen}
        onClose={() => setBulkPriceModalOpen(false)}
        products={products}
        onUpdate={bulkUpdatePrices}
      />

      <InventorySyncModal
        isOpen={inventorySyncModalOpen}
        onClose={() => setInventorySyncModalOpen(false)}
        products={products}
        onUpdate={bulkUpdateStock}
      />

      <CategoryManagementModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        categories={categories}
        onCreateCategory={createCategory}
        onUpdateCategory={updateCategory}
        onDeleteCategory={deleteCategory}
      />

      <BulkUploadModal
        isOpen={bulkUploadModalOpen}
        onClose={() => setBulkUploadModalOpen(false)}
        onSuccess={handleProductsRefresh}
      />

      <ProductFormModal
        isOpen={addProductModalOpen}
        onClose={() => setAddProductModalOpen(false)}
        onSuccess={handleProductsRefresh}
      />
    </div>
  );
};

export default ManufacturerProducts;
