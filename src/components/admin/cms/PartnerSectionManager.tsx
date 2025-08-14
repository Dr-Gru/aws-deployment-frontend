import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, Save, X, Upload } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { useCMS } from '@/hooks/useCMS';
import { toast } from '@/hooks/use-toast';

export const PartnerSectionManager: React.FC = () => {
  const { getSetting, updateSetting, loading } = useCMSSettings();
  const { uploadImage } = useCMS();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    background_image: '',
    cta1_text: '',
    cta1_link: '',
    cta2_text: '',
    cta2_link: '',
  });
  const [uploading, setUploading] = useState(false);

  React.useEffect(() => {
    setFormData({
      title: getSetting('partner_section_title') || '',
      subtitle: getSetting('partner_section_subtitle') || '',
      background_image: getSetting('partner_section_background_image') || '',
      cta1_text: getSetting('partner_section_cta1_text') || '',
      cta1_link: getSetting('partner_section_cta1_link') || '',
      cta2_text: getSetting('partner_section_cta2_text') || '',
      cta2_link: getSetting('partner_section_cta2_link') || '',
    });
  }, [getSetting]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const settingsToUpdate = [
        { key: 'partner_section_title', value: formData.title },
        { key: 'partner_section_subtitle', value: formData.subtitle },
        { key: 'partner_section_background_image', value: formData.background_image },
        { key: 'partner_section_cta1_text', value: formData.cta1_text },
        { key: 'partner_section_cta1_link', value: formData.cta1_link },
        { key: 'partner_section_cta2_text', value: formData.cta2_text },
        { key: 'partner_section_cta2_link', value: formData.cta2_link },
      ];

      let allSuccessful = true;
      for (const setting of settingsToUpdate) {
        const success = await updateSetting(setting.key, setting.value);
        if (!success) {
          allSuccessful = false;
          break;
        }
      }
      
      if (allSuccessful) {
        toast({
          title: "Success",
          description: "Partner section updated successfully",
        });
        setIsEditing(false);
      } else {
        throw new Error('Failed to update some settings');
      }
    } catch (error) {
      console.error('Error updating partner section:', error);
      toast({
        title: "Error",
        description: "Failed to update partner section. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    // Reset form data
    setFormData({
      title: getSetting('partner_section_title') || '',
      subtitle: getSetting('partner_section_subtitle') || '',
      background_image: getSetting('partner_section_background_image') || '',
      cta1_text: getSetting('partner_section_cta1_text') || '',
      cta1_link: getSetting('partner_section_cta1_link') || '',
      cta2_text: getSetting('partner_section_cta2_text') || '',
      cta2_link: getSetting('partner_section_cta2_link') || '',
    });
    setIsEditing(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const imageUrl = await uploadImage(file, 'cms-assets');
      setFormData(prev => ({ ...prev, background_image: imageUrl }));
      toast({
        title: "Success",
        description: "Image uploaded successfully",
      });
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

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Partner Section</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Partner Section</CardTitle>
          <CardDescription>
            Manage the hero partner section on the homepage
          </CardDescription>
        </div>
        <Button onClick={handleEdit} size="sm" variant="outline">
          <Pencil className="h-4 w-4 mr-2" />
          Edit
        </Button>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Current Content</h4>
            <div className="space-y-2 text-sm">
              <p><strong>Title:</strong> {getSetting('partner_section_title') || 'Not set'}</p>
              <p><strong>Subtitle:</strong> {getSetting('partner_section_subtitle') || 'Not set'}</p>
              <p><strong>CTA 1:</strong> {getSetting('partner_section_cta1_text') || 'Not set'} → {getSetting('partner_section_cta1_link') || 'Not set'}</p>
              <p><strong>CTA 2:</strong> {getSetting('partner_section_cta2_text') || 'Not set'} → {getSetting('partner_section_cta2_link') || 'Not set'}</p>
            </div>
          </div>

          {formData.background_image && (
            <div>
              <h4 className="font-medium mb-2">Background Image</h4>
              <img 
                src={formData.background_image} 
                alt="Partner section background" 
                className="w-full max-w-sm h-32 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>
      </CardContent>

      {/* Edit Dialog */}
      <Dialog open={isEditing} onOpenChange={(open) => open ? handleEdit() : handleCancel()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Partner Section</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter section title"
              />
            </div>

            <div>
              <Label htmlFor="subtitle">Subtitle</Label>
              <Textarea
                id="subtitle"
                value={formData.subtitle}
                onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                placeholder="Enter section subtitle"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="background_image">Background Image</Label>
              <div className="space-y-2">
                <Input
                  id="background_image"
                  value={formData.background_image}
                  onChange={(e) => setFormData(prev => ({ ...prev, background_image: e.target.value }))}
                  placeholder="Enter image URL or upload below"
                />
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                    id="image-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('image-upload')?.click()}
                    disabled={uploading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cta1_text">First Button Text</Label>
                <Input
                  id="cta1_text"
                  value={formData.cta1_text}
                  onChange={(e) => setFormData(prev => ({ ...prev, cta1_text: e.target.value }))}
                  placeholder="Button text"
                />
              </div>
              <div>
                <Label htmlFor="cta1_link">First Button Link</Label>
                <Input
                  id="cta1_link"
                  value={formData.cta1_link}
                  onChange={(e) => setFormData(prev => ({ ...prev, cta1_link: e.target.value }))}
                  placeholder="/link"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cta2_text">Second Button Text</Label>
                <Input
                  id="cta2_text"
                  value={formData.cta2_text}
                  onChange={(e) => setFormData(prev => ({ ...prev, cta2_text: e.target.value }))}
                  placeholder="Button text"
                />
              </div>
              <div>
                <Label htmlFor="cta2_link">Second Button Link</Label>
                <Input
                  id="cta2_link"
                  value={formData.cta2_link}
                  onChange={(e) => setFormData(prev => ({ ...prev, cta2_link: e.target.value }))}
                  placeholder="/link"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button onClick={handleCancel} variant="outline">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};