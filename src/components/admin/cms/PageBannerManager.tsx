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
import { Plus, Edit, Trash2, Image, Globe } from 'lucide-react';
import { useCMS, CMSPageBanner } from '@/hooks/useCMS';

const AVAILABLE_ROUTES = [
  { path: '/browse', name: 'Browse Page' },
  { path: '/shop', name: 'Shop Page' },
  { path: '/services', name: 'Services Page' },
  { path: '/appointments', name: 'Appointments Page' },
  { path: '/staff', name: 'Staff Page' },
  { path: '/live-shopping', name: 'Live Shopping Page' },
  { path: '/about', name: 'About Page' },
  { path: '/contact', name: 'Contact Page' },
  { path: '/faq', name: 'FAQ Page' },
  { path: '/help', name: 'Help Page' },
];

export const PageBannerManager = () => {
  const { pageBanners, createPageBanner, deletePageBanner, uploadImage } = useCMS();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<CMSPageBanner | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    pageRoute: '',
    title: '',
    subtitle: '',
    imageUrl: '',
    mobileImageUrl: '',
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      pageRoute: '',
      title: '',
      subtitle: '',
      imageUrl: '',
      mobileImageUrl: '',
      isActive: true
    });
    setEditingBanner(null);
  };

  const handleEdit = (banner: CMSPageBanner) => {
    setFormData({
      pageRoute: banner.pageRoute,
      title: banner.title,
      subtitle: banner.subtitle || '',
      imageUrl: banner.imageUrl,
      mobileImageUrl: banner.mobileImageUrl || '',
      isActive: banner.isActive
    });
    setEditingBanner(banner);
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (file: File, isMobile = false) => {
    console.log('📤 Starting image upload:', { file: file.name, isMobile });
    setUploading(true);
    try {
      const url = await uploadImage(file, 'page-banners');
      console.log('📤 Image upload result:', { url, isMobile });
      if (url) {
        setFormData(prev => {
          const newData = {
            ...prev,
            [isMobile ? 'mobileImageUrl' : 'imageUrl']: url
          };
          console.log('📤 Updated form data:', newData);
          return newData;
        });
      } else {
        console.error('📤 No URL returned from upload');
      }
    } catch (error) {
      console.error('📤 Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Page Banner Form Data:', formData);
    
    await createPageBanner(formData);
    
    setIsDialogOpen(false);
    resetForm();
  };

  const getRouteDisplayName = (route: string) => {
    return AVAILABLE_ROUTES.find(r => r.path === route)?.name || route;
  };

  const getUsedRoutes = () => {
    return pageBanners.map(b => b.pageRoute);
  };

  const getAvailableRoutes = () => {
    const used = getUsedRoutes();
    return AVAILABLE_ROUTES.filter(route => 
      !used.includes(route.path) || (editingBanner && editingBanner.pageRoute === route.path)
    );
  };

  const handleDelete = async (bannerId: string) => {
    if (window.confirm('Are you sure you want to delete this page banner? This action cannot be undone.')) {
      await deletePageBanner(bannerId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Page Banner Management</h2>
          <p className="text-muted-foreground">
            Set custom banners for specific pages across the platform
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Page Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? 'Edit Page Banner' : 'Create Page Banner'}
              </DialogTitle>
              <DialogDescription>
                Configure a custom banner for a specific page
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="page-route">Page Route *</Label>
                  <Select 
                    value={formData.pageRoute} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, pageRoute: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select page" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableRoutes().map((route) => (
                        <SelectItem key={route.path} value={route.path}>
                          {route.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Banner Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtitle">Subtitle</Label>
                <Textarea
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                  rows={2}
                  placeholder="Optional descriptive text for the banner"
                />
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
                  {formData.imageUrl && (
                    <img 
                      src={formData.imageUrl.startsWith('http') ? formData.imageUrl : `http://localhost:3000${formData.imageUrl}`}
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
                  {formData.mobileImageUrl && (
                    <img 
                      src={formData.mobileImageUrl.startsWith('http') ? formData.mobileImageUrl : `http://localhost:3000${formData.mobileImageUrl}`}
                      alt="Mobile preview" 
                      className="w-full h-20 object-cover rounded border"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is-active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="is-active">Active</Label>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading || !formData.pageRoute || !formData.title || !formData.imageUrl}>
                  {uploading ? 'Uploading...' : editingBanner ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {pageBanners.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Globe className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No page banners yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create custom banners for specific pages to enhance user experience
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Page Banner
              </Button>
            </CardContent>
          </Card>
        ) : (
          pageBanners.map((banner) => (
            <Card key={banner.id}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <img 
                      src={banner.imageUrl.startsWith('http') ? banner.imageUrl : `http://localhost:3000${banner.imageUrl}`}
                      alt={banner.title}
                      className="w-20 h-12 object-cover rounded border"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold truncate">{banner.title}</h3>
                      <Badge variant={banner.isActive ? "default" : "secondary"}>
                        {banner.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Globe className="h-3 w-3" />
                      <span className="text-sm font-medium">{getRouteDisplayName(banner.pageRoute)}</span>
                      <Badge variant="outline">{banner.pageRoute}</Badge>
                    </div>
                    {banner.subtitle && (
                      <p className="text-sm text-muted-foreground">{banner.subtitle}</p>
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
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {getAvailableRoutes().length === 0 && pageBanners.length > 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <Image className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground text-center">
              All available pages have banners configured
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};