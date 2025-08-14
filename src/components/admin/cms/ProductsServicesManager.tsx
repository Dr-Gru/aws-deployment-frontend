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
import { useCMS, CMSCategory } from '@/hooks/useCMS';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';
import { useServices } from '@/hooks/useServices';
import { useProducts } from '@/hooks/useProducts';
import { ServiceCategoriesManager } from './ServiceCategoriesManager';
import { ProductCategoriesManager } from './ProductCategoriesManager';

interface CategoryFormData {
  category_type: 'service' | 'product';
  category_id?: string;
  subcategory_id?: string;
  product_category_id?: string;
  product_subcategory_id?: string;
  image_url: string;
  provider_count: number;
  position: number;
  is_active: boolean;
}

export const ProductsServicesManager = () => {
  const { 
    categories, 
    loading, 
    createCategory, 
    updateCategory, 
    deleteCategory, 
    uploadImage 
  } = useCMS();
  
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  const { services } = useServices();
  const { products } = useProducts();

  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CMSCategory | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>({
    category_type: 'service',
    category_id: '',
    subcategory_id: '',
    product_category_id: '',
    product_subcategory_id: '',
    image_url: '',
    provider_count: 0,
    position: 0,
    is_active: true
  });
  const [uploading, setUploading] = useState(false);

  const cmsServices = categories.filter(cat => cat.category_type === 'service').sort((a, b) => a.position - b.position);
  const cmsProducts = categories.filter(cat => cat.category_type === 'product').sort((a, b) => a.position - b.position);

  const handleOpenDialog = (category?: CMSCategory) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        category_type: category.category_type,
        category_id: (category as any).category_id || undefined,
        subcategory_id: (category as any).subcategory_id || undefined,
        product_category_id: (category as any).product_category_id || undefined,
        product_subcategory_id: (category as any).product_subcategory_id || undefined,
        image_url: category.image_url,
        provider_count: category.provider_count,
        position: category.position,
        is_active: category.is_active
      });
    } else {
      setEditingCategory(null);
      setFormData({
        category_type: 'service',
        category_id: undefined,
        subcategory_id: undefined,
        product_category_id: undefined,
        product_subcategory_id: undefined,
        image_url: '',
        provider_count: 0,
        position: Math.max(...categories.map(c => c.position), 0) + 1,
        is_active: true
      });
    }
    setShowDialog(true);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const imageUrl = await uploadImage(file, 'categories');
      if (imageUrl) {
        setFormData(prev => ({ ...prev, image_url: imageUrl }));
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      console.log('🔍 Form data before cleaning:', formData);
      
      // Clean up the form data to ensure proper null values for foreign keys
      const cleanFormData = {
        category_type: formData.category_type,
        image_url: formData.image_url,
        provider_count: formData.provider_count,
        position: formData.position,
        is_active: formData.is_active,
        // Only include foreign key fields if they have actual values
        ...(formData.category_id && formData.category_id !== '' && { category_id: formData.category_id }),
        ...(formData.subcategory_id && formData.subcategory_id !== '' && { subcategory_id: formData.subcategory_id }),
        ...(formData.product_category_id && formData.product_category_id !== '' && { product_category_id: formData.product_category_id }),
        ...(formData.product_subcategory_id && formData.product_subcategory_id !== '' && { product_subcategory_id: formData.product_subcategory_id })
      };

      console.log('🔍 Clean form data:', cleanFormData);

      let result;
      if (editingCategory) {
        console.log('🔄 Updating existing category:', editingCategory.id);
        result = await updateCategory(editingCategory.id, cleanFormData);
      } else {
        console.log('➕ Creating new category');
        result = await createCategory(cleanFormData);
      }
      
      console.log('🔍 Operation result:', result);
      
      if (result) {
        setShowDialog(false);
        setEditingCategory(null);
        console.log('✅ Category operation completed successfully');
      } else {
        console.log('❌ Category operation failed');
      }
    } catch (error) {
      console.error('❌ Error in handleSubmit:', error);
    }
  };

  const handleDelete = async (categoryId: string) => {
    try {
      await deleteCategory(categoryId);
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  // Helper functions to get category info and provider counts
  const getCategoryInfo = (category: CMSCategory) => {
    if (category.category_type === 'service') {
      const serviceCategory = serviceCategories.find(c => c.id === (category as any).category_id);
      const subcategory = serviceCategories.find(c => c.id === (category as any).subcategory_id);
      const categoryName = subcategory?.name || serviceCategory?.name || 'Unknown Category';
      const providerCount = services.filter(s => 
        s.category_id === (category as any).category_id && 
        (!subcategory || s.subcategory_id === (category as any).subcategory_id)
      ).length;
      return { categoryName, providerCount };
    } else {
      const productCategory = productCategories.find(c => c.id === (category as any).product_category_id);
      const subcategory = productCategories.find(c => c.id === (category as any).product_subcategory_id);
      const categoryName = subcategory?.name || productCategory?.name || 'Unknown Category';
      const providerCount = products.filter(p => 
        p.category === productCategory?.name && 
        (!subcategory || p.category === subcategory?.name)
      ).length;
      return { categoryName, providerCount };
    }
  };

  const CategoryCard = ({ category }: { category: CMSCategory }) => {
    const { categoryName, providerCount } = getCategoryInfo(category);
    
    return (
      <Card className="group hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {category.image_url ? (
                <img 
                  src={category.image_url} 
                  alt={categoryName}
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
                <h3 className="font-semibold text-base truncate">{categoryName}</h3>
                <Badge variant={category.is_active ? "default" : "secondary"}>
                  {category.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {providerCount} provider{providerCount !== 1 ? 's' : ''}
              </p>
              <p className="text-xs text-muted-foreground">Position: {category.position}</p>
            </div>
          
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenDialog(category)}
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
                  <AlertDialogTitle>Delete Category</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{getCategoryInfo(category).categoryName}"? This action cannot be undone.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(category.id)}>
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

  if (loading) {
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
        
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </DialogTitle>
              <DialogDescription>
                Configure a category for the homepage sections
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Category Type</Label>
                <Select 
                  value={formData.category_type} 
                  onValueChange={(value: 'service' | 'product') => 
                    setFormData(prev => ({ 
                      ...prev, 
                      category_type: value,
                      category_id: '',
                      subcategory_id: '',
                      product_category_id: '',
                      product_subcategory_id: ''
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="service">Beauty Service</SelectItem>
                    <SelectItem value="product">Beauty Product</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.category_type === 'service' ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select 
                      value={formData.category_id} 
                      onValueChange={(value) => 
                        setFormData(prev => ({ ...prev, category_id: value, subcategory_id: '' }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceCategories.filter(cat => cat.level === 1).map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.category_id && (
                    <div className="space-y-2">
                      <Label htmlFor="subcategory">Subcategory (Optional)</Label>
                      <Select 
                        value={formData.subcategory_id} 
                        onValueChange={(value) => 
                          setFormData(prev => ({ ...prev, subcategory_id: value }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subcategory" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceCategories
                            .filter(cat => cat.parent_id === formData.category_id)
                            .map((subcategory) => (
                            <SelectItem key={subcategory.id} value={subcategory.id}>
                              {subcategory.name}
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
                    <Label htmlFor="product_category">Category</Label>
                    <Select 
                      value={formData.product_category_id} 
                      onValueChange={(value) => 
                        setFormData(prev => ({ ...prev, product_category_id: value, product_subcategory_id: '' }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {productCategories.filter(cat => cat.level === 1).map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.product_category_id && (
                    <div className="space-y-2">
                      <Label htmlFor="product_subcategory">Subcategory (Optional)</Label>
                      <Select 
                        value={formData.product_subcategory_id} 
                        onValueChange={(value) => 
                          setFormData(prev => ({ ...prev, product_subcategory_id: value }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subcategory" />
                        </SelectTrigger>
                        <SelectContent>
                          {productCategories
                            .filter(cat => cat.parent_id === formData.product_category_id)
                            .map((subcategory) => (
                            <SelectItem key={subcategory.id} value={subcategory.id}>
                              {subcategory.name}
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
                  value={formData.position}
                  onChange={(e) => setFormData(prev => ({ ...prev, position: parseInt(e.target.value) || 0 }))}
                />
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
                {formData.image_url && (
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100">
                    <img 
                      src={formData.image_url} 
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
                  !formData.image_url || 
                  (formData.category_type === 'service' && !formData.category_id) ||
                  (formData.category_type === 'product' && !formData.product_category_id)
                }
              >
                {editingCategory ? 'Update' : 'Create'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="homepage-services" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="homepage-services" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Homepage Services ({cmsServices.length})
          </TabsTrigger>
          <TabsTrigger value="homepage-products" className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            Homepage Products ({cmsProducts.length})
          </TabsTrigger>
          <TabsTrigger value="actual-services" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Actual Services Categories
          </TabsTrigger>
          <TabsTrigger value="product-categories" className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Products Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="homepage-services" className="space-y-4">
          {cmsServices.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Homepage Service Categories</h3>
                <p className="text-muted-foreground mb-4">
                  Create categories to display in the homepage Beauty Services carousel.
                </p>
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Service Category
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {cmsServices.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="homepage-products" className="space-y-4">
          {cmsProducts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Homepage Product Categories</h3>
                <p className="text-muted-foreground mb-4">
                  Create categories to display in the homepage Beauty Products carousel.
                </p>
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product Category
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {cmsProducts.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="actual-services" className="space-y-4">
          <ServiceCategoriesManager />
        </TabsContent>

        <TabsContent value="product-categories" className="space-y-4">
          <ProductCategoriesManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};