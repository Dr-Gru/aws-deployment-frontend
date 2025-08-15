import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Image, ExternalLink, GripVertical } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { useToast } from '@/hooks/use-toast';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';

interface CategoryBannerFormData {
  image_url: string;
  mobile_image_url?: string;
  cta_url?: string;
}

export const CategoryBannerManager = () => {
  const { categoryBanners, createCategoryBanner, updateCategoryBanner, deleteCategoryBanner, uploadImage } = useCMS();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState<CategoryBannerFormData>({
    image_url: '',
    mobile_image_url: '',
    cta_url: ''
  });
  const [selectedCategory, setSelectedCategory] = useState('');

  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();

  // Dynamic category options from both service and product categories
  const categoryOptions = [
    ...serviceCategories.map(cat => ({ value: cat.slug, label: cat.name, type: 'service' })),
    ...productCategories.map(cat => ({ value: cat.slug, label: cat.name, type: 'product' }))
  ];

  const resetForm = () => {
    setFormData({
      image_url: '',
      mobile_image_url: '',
      cta_url: ''
    });
    setSelectedCategory('');
    setEditingBanner(null);
  };

  const handleEdit = (banner: any) => {
    setFormData({
      image_url: banner.image_url,
      mobile_image_url: banner.mobile_image_url || '',
      cta_url: banner.cta_url || ''
    });
    setSelectedCategory(banner.category_slug);
    setEditingBanner(banner);
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (file: File, isMobile = false) => {
    setUploading(true);
    try {
      const url = await uploadImage(file, 'category-banners');
      if (url) {
        setFormData(prev => ({
          ...prev,
          [isMobile ? 'mobile_image_url' : 'image_url']: url
        }));
        toast({
          title: "Success",
          description: "Image uploaded successfully",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.image_url || !selectedCategory) {
      toast({
        title: "Error",
        description: "Desktop image and category are required",
        variant: "destructive",
      });
      return;
    }

    try {
      const categoryInfo = categoryOptions.find(cat => cat.value === selectedCategory);
      const categoryLabel = categoryInfo?.label || selectedCategory;
      
      const bannerData = {
        category_slug: selectedCategory,
        title: `${categoryLabel} Banner`,
        image_url: formData.image_url,
        mobile_image_url: formData.mobile_image_url || null,
        cta_url: formData.cta_url || null,
        position: 0,
        is_active: true
      };

      if (editingBanner) {
        await updateCategoryBanner(editingBanner.id, bannerData);
      } else {
        await createCategoryBanner(bannerData);
      }
      
      toast({
        title: "Success",
        description: `Category banner ${editingBanner ? 'updated' : 'created'} successfully`,
      });
      
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving category banner:', error);
      toast({
        title: "Error",
        description: "Failed to save category banner",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this category banner?')) {
      await deleteCategoryBanner(id);
    }
  };

  // Group banners by category
  const bannersByCategory = categoryBanners.reduce((acc: any, banner: any) => {
    if (!acc[banner.category_slug]) {
      acc[banner.category_slug] = [];
    }
    acc[banner.category_slug].push(banner);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Category Banner Management</h2>
          <p className="text-muted-foreground">
            Manage banners for specific product and service categories
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? 'Edit Category Banner' : 'Create New Category Banner'}
              </DialogTitle>
              <DialogDescription>
                Configure banner content for a specific category page
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select 
                  value={selectedCategory} 
                  onValueChange={setSelectedCategory}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((option, index) => (
                      <SelectItem key={`category-select-${option.value}-${option.type}-${index}`} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {option.type}
                          </Badge>
                          {option.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="desktop-image">Desktop Image *</Label>
                  <Input
                    id="desktop-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file, false);
                    }}
                  />
                  {formData.image_url && (
                    <img 
                      src={formData.image_url} 
                      alt="Desktop preview" 
                      className="w-full h-20 object-cover rounded border"
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile-image">Mobile Image</Label>
                  <Input
                    id="mobile-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file, true);
                    }}
                  />
                  {formData.mobile_image_url && (
                    <img 
                      src={formData.mobile_image_url} 
                      alt="Mobile preview" 
                      className="w-full h-20 object-cover rounded border"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cta-url">Call-to-Action URL</Label>
                <Input
                  id="cta-url"
                  value={formData.cta_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, cta_url: e.target.value }))}
                  placeholder="/products"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading || !formData.image_url || !selectedCategory}>
                  {uploading ? 'Uploading...' : editingBanner ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {Object.keys(bannersByCategory).length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Image className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No category banners yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first category banner to showcase on category pages
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Category Banner
              </Button>
            </CardContent>
          </Card>
        ) : (
          Object.entries(bannersByCategory).map(([categorySlug, banners]: [string, any]) => {
            const categoryInfo = categoryOptions.find(cat => cat.value === categorySlug);
            const categoryLabel = categoryInfo?.label || categorySlug;
            const categoryType = categoryInfo?.type || 'unknown';
            return (
              <Card key={categorySlug}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Badge variant="secondary">{categoryType}</Badge>
                    <span className="font-semibold">{categoryLabel}</span>
                    <Badge variant="outline" className="text-xs">
                      {banners.length} banner{banners.length !== 1 ? 's' : ''}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {banners.map((banner: any) => (
                    <div key={banner.id} className="flex items-start gap-4 p-4 rounded-lg border">
                      <div className="flex-shrink-0">
                        <GripVertical className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-shrink-0">
                        <img 
                          src={banner.image_url} 
                          alt={banner.title}
                          className="w-20 h-12 object-cover rounded border"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold truncate">{categoryLabel} Banner</h4>
                          <Badge variant={banner.is_active ? "default" : "secondary"}>
                            {banner.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        {banner.cta_url && (
                          <div className="flex items-center gap-2 text-sm">
                            <ExternalLink className="h-3 w-3" />
                            <span className="text-muted-foreground">Click URL: {banner.cta_url}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(banner)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(banner.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};