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
    imageUrl: '',
    mobileImageUrl: '',
    ctaText: '',
    ctaLink: '',
    secondaryCtaText: '',
    secondaryCtaLink: '',
    position: 0,
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      imageUrl: '',
      mobileImageUrl: '',
      ctaText: '',
      ctaLink: '',
      secondaryCtaText: '',
      secondaryCtaLink: '',
      position: 0,
      isActive: true
    });
    setEditingBanner(null);
  };

  const handleEdit = (banner: CMSBanner) => {
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      imageUrl: banner.imageUrl,
      mobileImageUrl: banner.mobileImageUrl || '',
      ctaText: banner.ctaText || '',
      ctaLink: banner.ctaLink || '',
      secondaryCtaText: (banner as any).secondaryCtaText || '',
      secondaryCtaLink: (banner as any).secondaryCtaLink || '',
      position: banner.position,
      isActive: banner.isActive
    });
    setEditingBanner(banner);
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (file: File, isMobile = false) => {
    setUploading(true);
    try {
      const url = await uploadImage(file, 'banners');
      if (url) {
        setFormData(prev => ({
          ...prev,
          [isMobile ? 'mobileImageUrl' : 'imageUrl']: url
        }));
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingBanner) {
      await updateBanner(editingBanner.id, formData as Partial<CMSBanner>);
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
                  {formData.imageUrl && (
                    <img 
                      src={formData.imageUrl} 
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
                      src={formData.mobileImageUrl} 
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
                    value={formData.ctaText}
                    onChange={(e) => setFormData(prev => ({ ...prev, ctaText: e.target.value }))}
                    placeholder="Shop Now"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cta-link">Primary CTA Link</Label>
                  <Input
                    id="cta-link"
                    value={formData.ctaLink}
                    onChange={(e) => setFormData(prev => ({ ...prev, ctaLink: e.target.value }))}
                    placeholder="/products"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondary-cta-text">Secondary CTA Text</Label>
                  <Input
                    id="secondary-cta-text"
                    value={formData.secondaryCtaText}
                    onChange={(e) => setFormData(prev => ({ ...prev, secondaryCtaText: e.target.value }))}
                    placeholder="Book A Service"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondary-cta-link">Secondary CTA Link</Label>
                  <Input
                    id="secondary-cta-link"
                    value={formData.secondaryCtaLink}
                    onChange={(e) => setFormData(prev => ({ ...prev, secondaryCtaLink: e.target.value }))}
                    placeholder="/services"
                  />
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
                <Button type="submit" disabled={uploading || !formData.title || !formData.imageUrl}>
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
                      src={banner.imageUrl} 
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
                      <Badge variant="outline">Position {banner.position}</Badge>
                    </div>
                    {banner.subtitle && (
                      <p className="text-sm text-muted-foreground mb-2">{banner.subtitle}</p>
                    )}
                    <div className="space-y-1">
                      {banner.ctaText && (
                        <div className="flex items-center gap-2 text-sm">
                          <ExternalLink className="h-3 w-3" />
                          <span className="font-medium">{banner.ctaText}</span>
                          {banner.ctaLink && (
                            <span className="text-muted-foreground">→ {banner.ctaLink}</span>
                          )}
                        </div>
                      )}
                      {(banner as any).secondaryCtaText && (
                        <div className="flex items-center gap-2 text-sm">
                          <ExternalLink className="h-3 w-3" />
                          <span className="font-medium">{(banner as any).secondaryCtaText}</span>
                          {(banner as any).secondaryCtaLink && (
                            <span className="text-muted-foreground">→ {(banner as any).secondaryCtaLink}</span>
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