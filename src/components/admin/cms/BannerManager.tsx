import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Image, ExternalLink, GripVertical } from 'lucide-react';
import { useCMS, CMSBanner } from '@/hooks/useCMS';

export const BannerManager = () => {
  const { banners, createBanner, updateBanner, deleteBanner, uploadImage } = useCMS();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<CMSBanner | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    image_url: '',
    mobile_image_url: '',
    cta_text: '',
    cta_link: '',
    cta_text_2: '',
    cta_link_2: '',
    position: 0,
    is_active: true
  });

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      image_url: '',
      mobile_image_url: '',
      cta_text: '',
      cta_link: '',
      cta_text_2: '',
      cta_link_2: '',
      position: 0,
      is_active: true
    });
    setEditingBanner(null);
  };

  const handleEdit = (banner: CMSBanner) => {
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      image_url: banner.image_url,
      mobile_image_url: banner.mobile_image_url || '',
      cta_text: banner.cta_text || '',
      cta_link: banner.cta_link || '',
      cta_text_2: banner.cta_text_2 || '',
      cta_link_2: banner.cta_link_2 || '',
      position: banner.position,
      is_active: banner.is_active
    });
    setEditingBanner(banner);
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (file: File, isMobile = false) => {
    setUploading(true);
    const url = await uploadImage(file, 'banners');
    if (url) {
      setFormData(prev => ({
        ...prev,
        [isMobile ? 'mobile_image_url' : 'image_url']: url
      }));
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingBanner) {
      await updateBanner(editingBanner.id, formData);
    } else {
      await createBanner(formData);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this banner?')) {
      await deleteBanner(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Banner Management</h2>
          <p className="text-muted-foreground">
            Manage homepage banners and sliders
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? 'Edit Banner' : 'Create New Banner'}
              </DialogTitle>
              <DialogDescription>
                Configure banner content, images, and call-to-action
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    type="number"
                    value={formData.position}
                    onChange={(e) => setFormData(prev => ({ ...prev, position: parseInt(e.target.value) }))}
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

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cta-text">Primary CTA Text</Label>
                  <Input
                    id="cta-text"
                    value={formData.cta_text}
                    onChange={(e) => setFormData(prev => ({ ...prev, cta_text: e.target.value }))}
                    placeholder="Shop Now"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cta-link">Primary CTA Link</Label>
                  <Input
                    id="cta-link"
                    value={formData.cta_link}
                    onChange={(e) => setFormData(prev => ({ ...prev, cta_link: e.target.value }))}
                    placeholder="/products"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cta-text-2">Secondary CTA Text</Label>
                  <Input
                    id="cta-text-2"
                    value={formData.cta_text_2}
                    onChange={(e) => setFormData(prev => ({ ...prev, cta_text_2: e.target.value }))}
                    placeholder="Learn More"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cta-link-2">Secondary CTA Link</Label>
                  <Input
                    id="cta-link-2"
                    value={formData.cta_link_2}
                    onChange={(e) => setFormData(prev => ({ ...prev, cta_link_2: e.target.value }))}
                    placeholder="/about"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is-active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
                <Label htmlFor="is-active">Active</Label>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading || !formData.title || !formData.image_url}>
                  {uploading ? 'Uploading...' : editingBanner ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {banners.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Image className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No banners yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first banner to showcase on the homepage
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Banner
              </Button>
            </CardContent>
          </Card>
        ) : (
          banners.map((banner) => (
            <Card key={banner.id}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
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
                      <h3 className="font-semibold truncate">{banner.title}</h3>
                      <Badge variant={banner.is_active ? "default" : "secondary"}>
                        {banner.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">Position {banner.position}</Badge>
                    </div>
                    {banner.subtitle && (
                      <p className="text-sm text-muted-foreground mb-2">{banner.subtitle}</p>
                    )}
                    <div className="space-y-1">
                      {banner.cta_text && (
                        <div className="flex items-center gap-2 text-sm">
                          <ExternalLink className="h-3 w-3" />
                          <span>{banner.cta_text}</span>
                          {banner.cta_link && (
                            <span className="text-muted-foreground">→ {banner.cta_link}</span>
                          )}
                        </div>
                      )}
                      {banner.cta_text_2 && (
                        <div className="flex items-center gap-2 text-sm">
                          <ExternalLink className="h-3 w-3" />
                          <span>{banner.cta_text_2}</span>
                          {banner.cta_link_2 && (
                            <span className="text-muted-foreground">→ {banner.cta_link_2}</span>
                          )}
                        </div>
                      )}
                    </div>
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
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};