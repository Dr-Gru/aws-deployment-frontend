
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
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
  Clock,
  Eye
} from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { Product } from '@/services';
import { BulkPriceUpdateModal } from '@/components/products/BulkPriceUpdateModal';
import { InventorySyncModal } from '@/components/products/InventorySyncModal';
import { CategoryManagementModal } from '@/components/products/CategoryManagementModal';
import { BulkUploadModal } from '@/components/products/BulkUploadModal';
import { ProductFormModal } from '@/components/products/ProductFormModal';
import { ManufacturerProductEditModal } from '@/components/products/ManufacturerProductEditModal';
import { ProductViewModal } from '@/components/products/ProductViewModal';
import { ProductDeletionManager } from '@/components/manufacturer/ProductDeletionManager';

const RetailerProducts = () => {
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
  const [editProductModalOpen, setEditProductModalOpen] = useState(false);
  const [viewProductModalOpen, setViewProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const {
    products,
    categories,
    loading,
    bulkUpdatePrices,
    bulkUpdateIndividualPrices,
    bulkUpdateStock,
    bulkUpdateIndividualStock,
    updateQCStatus,
    updateProduct,
    deleteProduct,
    generateCSVTemplate,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchProducts,
  } = useProducts();

  const handleProductsRefresh = () => {
    fetchProducts();
  };

  const handleEditProduct = (product: Product) => {
    console.log('Editing product:', product);
    setSelectedProduct({ ...product }); // Create a copy to avoid reference issues
    setEditProductModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditProductModalOpen(false);
    setSelectedProduct(null);
  };

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setViewProductModalOpen(true);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteProduct(productId);
    }
  };

  const handleToggleActive = async (product: Product, isActive: boolean) => {
    try {
      await updateProduct(product.id, { isActive });
      toast({
        title: "Success",
        description: `Product ${isActive ? 'activated' : 'deactivated'} successfully`,
      });
    } catch (error) {
      console.error('Error toggling product status:', error);
      toast({
        title: "Error",
        description: "Failed to update product status",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (product: Product) => {
    if (product.stockQuantity === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (product.stockQuantity < 50) {
      return <Badge variant="outline" className="text-yellow-600">Low Stock</Badge>;
    } else if (product.isActive) {
      return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
    } else {
      return <Badge variant="outline">Inactive</Badge>;
    }
  };

  // const getQCBadge = (qc_status: string) => {
  //   switch (qc_status) {
  //     case 'passed':
  //       return <Badge variant="default" className="bg-green-100 text-green-800">
  //         <CheckCircle className="mr-1 h-3 w-3" />
  //         Passed
  //       </Badge>;
  //     case 'rejected':
  //       return <Badge variant="destructive">
  //         <XCircle className="mr-1 h-3 w-3" />
  //         Rejected
  //       </Badge>;
  //     case 'pending':
  //     default:
  //       return <Badge variant="outline" className="text-yellow-600">
  //         <Clock className="mr-1 h-3 w-3" />
  //         Pending
  //       </Badge>;
  //   }
  // };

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
      (statusFilter === 'active' && product.isActive && product.stockQuantity > 0) ||
      (statusFilter === 'low_stock' && product.stockQuantity > 0 && product.stockQuantity < 50) ||
      (statusFilter === 'out_of_stock' && product.stockQuantity === 0);
    
    const matchesQC = qcFilter === 'all' || product.qcStatus === qcFilter;
    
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
          {/* <TabsTrigger value="manage">Manage Products</TabsTrigger> */}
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
                {/* <Select value={qcFilter} onValueChange={setQcFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="QC Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All QC</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="passed">Passed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select> */}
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
                      {/* <TableHead>QC Status</TableHead> */}
                      <TableHead>Status</TableHead>
                      <TableHead>Active</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8">
                          Loading products...
                        </TableCell>
                      </TableRow>
                    ) : filteredProducts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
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
                              <p className="text-sm text-muted-foreground">{product.category?.name}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm">{product.sku || 'N/A'}</TableCell>
                          <TableCell>{product.stockQuantity} units</TableCell>
                          <TableCell>${product.price}</TableCell>
                          {/* <TableCell>{getQCBadge(product.qcStatus)}</TableCell> */}
                          <TableCell>{getStatusBadge(product)}</TableCell>
                          <TableCell>
                            <Switch
                              checked={product.isActive}
                              onCheckedChange={(checked) => handleToggleActive(product, checked)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleViewProduct(product)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                              >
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
                    <CardTitle className="text-lg">Bulk Stock Update</CardTitle>
                    <CardDescription>
                      Update stock levels for multiple products at once
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setInventorySyncModalOpen(true)}
                    >
                      <BarChart3 className="mr-2 h-4 w-4" />
                      Update Stock
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* <TabsContent value="manage">
          <ProductDeletionManager />
        </TabsContent> */}

      </Tabs>

      {/* Modals */}
      <BulkPriceUpdateModal
        isOpen={bulkPriceModalOpen}
        onClose={() => setBulkPriceModalOpen(false)}
        products={products}
        onUpdate={bulkUpdateIndividualPrices}
      />

      <InventorySyncModal
        isOpen={inventorySyncModalOpen}
        onClose={() => setInventorySyncModalOpen(false)}
        products={products}
        onUpdate={bulkUpdateIndividualStock}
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

      <ManufacturerProductEditModal
        product={selectedProduct}
        open={editProductModalOpen}
        onOpenChange={handleCloseEditModal}
        onUpdate={updateProduct}
        onProductUpdated={handleProductsRefresh}
      />

      <ProductViewModal
        open={viewProductModalOpen}
        onOpenChange={setViewProductModalOpen}
        product={selectedProduct}
      />
    </div>
  );
};

export default RetailerProducts;
