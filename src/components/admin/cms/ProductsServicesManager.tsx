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
import { ServiceCategoriesManager } from './ServiceCategoriesManager';
import { ProductCategoriesManager } from './ProductCategoriesManager';

interface CategoryFormData {
  category_type: 'service' | 'product';
  title: string;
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

  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CMSCategory | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>({
    category_type: 'service',
    title: '',
    image_url: '',
    provider_count: 0,
    position: 0,
    is_active: true
  });
  const [uploading, setUploading] = useState(false);

  const services = categories.filter(cat => cat.category_type === 'service').sort((a, b) => a.position - b.position);
  const products = categories.filter(cat => cat.category_type === 'product').sort((a, b) => a.position - b.position);

  const handleOpenDialog = (category?: CMSCategory) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        category_type: category.category_type,
        title: category.title,
        image_url: category.image_url,
        provider_count: category.provider_count,
        position: category.position,
        is_active: category.is_active
      });
    } else {
      setEditingCategory(null);
      setFormData({
        category_type: 'service',
        title: '',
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
      if (editingCategory) {
        await updateCategory(editingCategory.id, formData);
      } else {
        await createCategory(formData);
      }
      setShowDialog(false);
      setEditingCategory(null);
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const handleDelete = async (categoryId: string) => {
    try {
      await deleteCategory(categoryId);
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const CategoryCard = ({ category }: { category: CMSCategory }) => (
    <Card className="group hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
            {category.image_url ? (
              <img 
                src={category.image_url} 
                alt={category.title}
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
              <h3 className="font-semibold text-base truncate">{category.title}</h3>
              <Badge variant={category.is_active ? "default" : "secondary"}>
                {category.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {category.provider_count} provider{category.provider_count !== 1 ? 's' : ''}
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
                    Are you sure you want to delete "{category.title}"? This action cannot be undone.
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
                    setFormData(prev => ({ ...prev, category_type: value }))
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

              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Hair Services, Skincare Products"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="provider_count">Number of Providers</Label>
                <Input
                  id="provider_count"
                  type="number"
                  min="0"
                  value={formData.provider_count}
                  onChange={(e) => setFormData(prev => ({ ...prev, provider_count: parseInt(e.target.value) || 0 }))}
                />
              </div>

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
              <Button onClick={handleSubmit} disabled={!formData.title || !formData.image_url}>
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
            Homepage Services ({services.length})
          </TabsTrigger>
          <TabsTrigger value="homepage-products" className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            Homepage Products ({products.length})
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
          {services.length === 0 ? (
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
              {services.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="homepage-products" className="space-y-4">
          {products.length === 0 ? (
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
              {products.map((category) => (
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