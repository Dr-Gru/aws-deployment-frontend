import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Image as ImageIcon, ShoppingBag, Briefcase, Settings, Folder } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';
import { ServiceCategory, ServiceCategoryFormData } from '@/services/serviceCategoryService';
import { ProductCategory, ProductCategoryFormData } from '@/services/productCategoryService';
import { useServices } from '@/hooks/useServices';
import { useProducts } from '@/hooks/useProducts';
import { ServiceCategoriesManager } from './ServiceCategoriesManager';
import { ProductCategoriesManager } from './ProductCategoriesManager';


export const ProductsServicesManager = () => {
  const { 
    categories: serviceCategories, 
    loading: serviceLoading,
    createCategory: createServiceCategory, 
    updateCategory: updateServiceCategory, 
    deleteCategory: deleteServiceCategory, 
    uploadImage: uploadServiceImage 
  } = useServiceCategories();
  
  const { 
    categories: productCategories, 
    loading: productLoading,
    createCategory: createProductCategory, 
    updateCategory: updateProductCategory, 
    deleteCategory: deleteProductCategory, 
    uploadImage: uploadProductImage 
  } = useProductCategories();
  
  const { services } = useServices();
  const { products } = useProducts();

  const [showDialog, setShowDialog] = useState(false);
  const [categoryType, setCategoryType] = useState<'service' | 'product'>('service');
  const [editingServiceCategory, setEditingServiceCategory] = useState<ServiceCategory | null>(null);
  const [editingProductCategory, setEditingProductCategory] = useState<ProductCategory | null>(null);
  const [serviceFormData, setServiceFormData] = useState<ServiceCategoryFormData>({
    name: '',
    description: '',
    imageUrl: '',
    level: 1,
    parentId: null,
    position: 0,
    isActive: true
  });
  const [productFormData, setProductFormData] = useState<ProductCategoryFormData>({
    name: '',
    description: '',
    imageUrl: '',
    level: 1,
    parentId: null,
    position: 0,
    isActive: true
  });
  const [uploading, setUploading] = useState(false);

  const handleOpenServiceDialog = (category?: ServiceCategory) => {
    setCategoryType('service');
    if (category) {
      setEditingServiceCategory(category);
      setServiceFormData({
        name: category.name,
        description: category.description || '',
        imageUrl: category.imageUrl || '',
        level: category.level,
        parentId: category.parentId || null,
        position: category.position,
        isActive: category.isActive
      });
    } else {
      setEditingServiceCategory(null);
      setServiceFormData({
        name: '',
        description: '',
        imageUrl: '',
        level: 1,
        parentId: null,
        position: Math.max(...serviceCategories.map(c => c.position), 0) + 1,
        isActive: true
      });
    }
    setShowDialog(true);
  };

  const handleOpenProductDialog = (category?: ProductCategory) => {
    setCategoryType('product');
    if (category) {
      setEditingProductCategory(category);
      setProductFormData({
        name: category.name,
        description: category.description || '',
        imageUrl: category.imageUrl || '',
        level: category.level,
        parentId: category.parentId || null,
        position: category.position,
        isActive: category.isActive
      });
    } else {
      setEditingProductCategory(null);
      setProductFormData({
        name: '',
        description: '',
        imageUrl: '',
        level: 1,
        parentId: null,
        position: Math.max(...productCategories.map(c => c.position), 0) + 1,
        isActive: true
      });
    }
    setShowDialog(true);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      let imageUrl: string | null = null;
      if (categoryType === 'service') {
        imageUrl = await uploadServiceImage(file, 'service-categories');
        if (imageUrl) {
          setServiceFormData(prev => ({ ...prev, imageUrl }));
        }
      } else {
        imageUrl = await uploadProductImage(file, 'product-categories');
        if (imageUrl) {
          setProductFormData(prev => ({ ...prev, imageUrl }));
        }
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      let result;
      
      if (categoryType === 'service') {
        if (editingServiceCategory) {
          console.log('🔄 Updating existing service category:', editingServiceCategory.id);
          result = await updateServiceCategory(editingServiceCategory.id, serviceFormData);
        } else {
          console.log('➕ Creating new service category');
          result = await createServiceCategory(serviceFormData);
        }
      } else {
        if (editingProductCategory) {
          console.log('🔄 Updating existing product category:', editingProductCategory.id);
          result = await updateProductCategory(editingProductCategory.id, productFormData);
        } else {
          console.log('➕ Creating new product category');
          result = await createProductCategory(productFormData);
        }
      }
      
      console.log('🔍 Operation result:', result);
      
      if (result) {
        setShowDialog(false);
        setEditingServiceCategory(null);
        setEditingProductCategory(null);
        console.log('✅ Category operation completed successfully');
      } else {
        console.log('❌ Category operation failed');
      }
    } catch (error) {
      console.error('❌ Error in handleSubmit:', error);
    }
  };

  const handleDeleteService = async (categoryId: string) => {
    try {
      await deleteServiceCategory(categoryId);
    } catch (error) {
      console.error('Error deleting service category:', error);
    }
  };

  const handleDeleteProduct = async (categoryId: string) => {
    try {
      await deleteProductCategory(categoryId);
    } catch (error) {
      console.error('Error deleting product category:', error);
    }
  };

  // Helper functions to get provider counts
  const getServiceProviderCount = (category: ServiceCategory) => {
    return services.filter(s => 
      s.category_id === category.id || 
      (category.level === 1 && s.category_id === category.id)
    ).length;
  };

  const getProductProviderCount = (category: ProductCategory) => {
    return products.filter(p => 
      p.category === category.name || 
      (category.level === 1 && p.category === category.name)
    ).length;
  };

  const ServiceCategoryCard = ({ category }: { category: ServiceCategory }) => {
    const providerCount = getServiceProviderCount(category);
    
    return (
      <Card className="group hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {category.imageUrl ? (
                <img 
                  src={category.imageUrl} 
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon className="w-6 h-6" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-base truncate">{category.name}</h3>
                <Badge variant={category.isActive ? "default" : "secondary"}>
                  {category.isActive ? "Active" : "Inactive"}
                </Badge>
                <Badge variant="outline">Level {category.level}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {providerCount} service{providerCount !== 1 ? 's' : ''}
              </p>
              <p className="text-xs text-muted-foreground">Position: {category.position}</p>
            </div>
          
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenServiceDialog(category)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Service Category</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{category.name}"? This action cannot be undone.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDeleteService(category.id)}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const ProductCategoryCard = ({ category }: { category: ProductCategory }) => {
    const providerCount = getProductProviderCount(category);
    
    return (
      <Card className="group hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {category.imageUrl ? (
                <img 
                  src={category.imageUrl} 
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon className="w-6 h-6" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-base truncate">{category.name}</h3>
                <Badge variant={category.isActive ? "default" : "secondary"}>
                  {category.isActive ? "Active" : "Inactive"}
                </Badge>
                <Badge variant="outline">Level {category.level}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {providerCount} product{providerCount !== 1 ? 's' : ''}
              </p>
              <p className="text-xs text-muted-foreground">Position: {category.position}</p>
            </div>
          
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenProductDialog(category)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Product Category</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{category.name}"? This action cannot be undone.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDeleteProduct(category.id)}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (serviceLoading || productLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Products & Services Categories</h2>
          <p className="text-muted-foreground">
            Manage beauty services and products displayed on the homepage
          </p>
        </div>
        
        <div className="flex gap-2">
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenServiceDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Service Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>
                  {editingServiceCategory ? 'Edit Service Category' : 'Add New Service Category'}
                </DialogTitle>
                <DialogDescription>
                  Configure a service category for beauty services
                </DialogDescription>
              </DialogHeader>
            
            <div className="space-y-4">
              {categoryType === 'service' ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Category Name</Label>
                    <Input
                      id="name"
                      value={serviceFormData.name}
                      onChange={(e) => setServiceFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter category name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={serviceFormData.description || ''}
                      onChange={(e) => setServiceFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter category description"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="level">Category Level</Label>
                    <Select 
                      value={serviceFormData.level.toString()} 
                      onValueChange={(value) => 
                        setServiceFormData(prev => ({ 
                          ...prev, 
                          level: parseInt(value) as 1 | 2 | 3,
                          parentId: parseInt(value) === 1 ? null : prev.parentId
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Level 1 - Main Category</SelectItem>
                        <SelectItem value="2">Level 2 - Subcategory</SelectItem>
                        <SelectItem value="3">Level 3 - Service Type</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {serviceFormData.level > 1 && (
                    <div className="space-y-2">
                      <Label htmlFor="parent">Parent Category</Label>
                      <Select 
                        value={serviceFormData.parentId || ''} 
                        onValueChange={(value) => 
                          setServiceFormData(prev => ({ ...prev, parentId: value || null }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select parent category" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceCategories
                            .filter(cat => cat.level === serviceFormData.level - 1)
                            .map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Category Name</Label>
                    <Input
                      id="name"
                      value={productFormData.name}
                      onChange={(e) => setProductFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter category name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={productFormData.description || ''}
                      onChange={(e) => setProductFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter category description"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="level">Category Level</Label>
                    <Select 
                      value={productFormData.level.toString()} 
                      onValueChange={(value) => 
                        setProductFormData(prev => ({ 
                          ...prev, 
                          level: parseInt(value) as 1 | 2,
                          parentId: parseInt(value) === 1 ? null : prev.parentId
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Level 1 - Main Category</SelectItem>
                        <SelectItem value="2">Level 2 - Subcategory</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {productFormData.level > 1 && (
                    <div className="space-y-2">
                      <Label htmlFor="parent">Parent Category</Label>
                      <Select 
                        value={productFormData.parentId || ''} 
                        onValueChange={(value) => 
                          setProductFormData(prev => ({ ...prev, parentId: value || null }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select parent category" />
                        </SelectTrigger>
                        <SelectContent>
                          {productCategories
                            .filter(cat => cat.level === productFormData.level - 1)
                            .map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="position">Display Position</Label>
                <Input
                  id="position"
                  type="number"
                  min="0"
                  value={categoryType === 'service' ? serviceFormData.position : productFormData.position}
                  onChange={(e) => {
                    const position = parseInt(e.target.value) || 0;
                    if (categoryType === 'service') {
                      setServiceFormData(prev => ({ ...prev, position }));
                    } else {
                      setProductFormData(prev => ({ ...prev, position }));
                    }
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="isActive">Status</Label>
                <Select 
                  value={categoryType === 'service' ? (serviceFormData.isActive ? 'active' : 'inactive') : (productFormData.isActive ? 'active' : 'inactive')} 
                  onValueChange={(value) => {
                    const isActive = value === 'active';
                    if (categoryType === 'service') {
                      setServiceFormData(prev => ({ ...prev, isActive }));
                    } else {
                      setProductFormData(prev => ({ ...prev, isActive }));
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Category Image</Label>
                <div className="flex gap-2">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                  {uploading && <div className="text-sm text-muted-foreground">Uploading...</div>}
                </div>
                {(categoryType === 'service' ? serviceFormData.imageUrl : productFormData.imageUrl) && (
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100">
                    <img 
                      src={categoryType === 'service' ? serviceFormData.imageUrl : productFormData.imageUrl} 
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={
                  (categoryType === 'service' ? !serviceFormData.name : !productFormData.name) ||
                  (categoryType === 'service' ? !serviceFormData.imageUrl : !productFormData.imageUrl)
                }
              >
                {categoryType === 'service' 
                  ? (editingServiceCategory ? 'Update Service Category' : 'Create Service Category')
                  : (editingProductCategory ? 'Update Product Category' : 'Create Product Category')
                }
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showDialog && categoryType === 'product'} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenProductDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Product Category
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingProductCategory ? 'Edit Product Category' : 'Add New Product Category'}
              </DialogTitle>
              <DialogDescription>
                Configure a product category for beauty products
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Category Name</Label>
                <Input
                  id="name"
                  value={productFormData.name}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter category name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={productFormData.description || ''}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter category description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">Category Level</Label>
                <Select 
                  value={productFormData.level.toString()} 
                  onValueChange={(value) => 
                    setProductFormData(prev => ({ 
                      ...prev, 
                      level: parseInt(value) as 1 | 2,
                      parentId: parseInt(value) === 1 ? null : prev.parentId
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Level 1 - Main Category</SelectItem>
                    <SelectItem value="2">Level 2 - Subcategory</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {productFormData.level > 1 && (
                <div className="space-y-2">
                  <Label htmlFor="parent">Parent Category</Label>
                  <Select 
                    value={productFormData.parentId || ''} 
                    onValueChange={(value) => 
                      setProductFormData(prev => ({ ...prev, parentId: value || null }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select parent category" />
                    </SelectTrigger>
                    <SelectContent>
                      {productCategories
                        .filter(cat => cat.level === productFormData.level - 1)
                        .map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="position">Display Position</Label>
                <Input
                  id="position"
                  type="number"
                  min="0"
                  value={productFormData.position}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, position: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="isActive">Status</Label>
                <Select 
                  value={productFormData.isActive ? 'active' : 'inactive'} 
                  onValueChange={(value) => setProductFormData(prev => ({ ...prev, isActive: value === 'active' }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Category Image</Label>
                <div className="flex gap-2">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                  {uploading && <div className="text-sm text-muted-foreground">Uploading...</div>}
                </div>
                {productFormData.imageUrl && (
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100">
                    <img 
                      src={productFormData.imageUrl} 
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!productFormData.name || !productFormData.imageUrl}
              >
                {editingProductCategory ? 'Update Product Category' : 'Create Product Category'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <Tabs defaultValue="service-categories" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="service-categories" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Service Categories ({serviceCategories.length})
          </TabsTrigger>
          <TabsTrigger value="product-categories" className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            Product Categories ({productCategories.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="service-categories" className="space-y-4">
          {serviceCategories.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Service Categories</h3>
                <p className="text-muted-foreground mb-4">
                  Create service categories to organize beauty services.
                </p>
                <Button onClick={() => handleOpenServiceDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Service Category
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {serviceCategories.map((category) => (
                <ServiceCategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="product-categories" className="space-y-4">
          {productCategories.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Product Categories</h3>
                <p className="text-muted-foreground mb-4">
                  Create product categories to organize beauty products.
                </p>
                <Button onClick={() => handleOpenProductDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product Category
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {productCategories.map((category) => (
                <ProductCategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </TabsContent>

      </Tabs>
    </div>
  );
};