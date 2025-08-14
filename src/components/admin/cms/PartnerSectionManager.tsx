import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, Save, X, Upload, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePartnerSections, PartnerSection } from '@/hooks/usePartnerSections';
import { useCMS } from '@/hooks/useCMS';
import { toast } from '@/hooks/use-toast';

export const PartnerSectionManager: React.FC = () => {
  const { partnerSections, loading, createPartnerSection, updatePartnerSection, deletePartnerSection } = usePartnerSections();
  const { uploadImage } = useCMS();
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [editingSection, setEditingSection] = useState<PartnerSection | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    background_image: '',
    cta1_text: '',
    cta1_link: '',
    cta2_text: '',
    cta2_link: '',
    position: 0,
  });
  const [uploading, setUploading] = useState(false);

  const resetFormData = () => {
    setFormData({
      title: '',
      subtitle: '',
      background_image: '',
      cta1_text: '',
      cta1_link: '',
      cta2_text: '',
      cta2_link: '',
      position: partnerSections.length,
    });
  };

  const handleEdit = (section: PartnerSection) => {
    setEditingSection(section);
    setFormData({
      title: section.title,
      subtitle: section.subtitle || '',
      background_image: section.background_image || '',
      cta1_text: section.cta1_text || '',
      cta1_link: section.cta1_link || '',
      cta2_text: section.cta2_text || '',
      cta2_link: section.cta2_link || '',
      position: section.position,
    });
    setIsEditing(true);
  };

  const handleAdd = () => {
    resetFormData();
    setEditingSection(null);
    setIsAdding(true);
  };

  const handleSave = async () => {
    try {
      const sectionData = {
        title: formData.title,
        subtitle: formData.subtitle || null,
        background_image: formData.background_image || null,
        cta1_text: formData.cta1_text || null,
        cta1_link: formData.cta1_link || null,
        cta2_text: formData.cta2_text || null,
        cta2_link: formData.cta2_link || null,
        position: formData.position,
        is_active: true,
      };

      let success = false;
      if (editingSection) {
        success = await updatePartnerSection(editingSection.id, sectionData);
      } else {
        success = await createPartnerSection(sectionData);
      }
      
      if (success) {
        setIsEditing(false);
        setIsAdding(false);
        setEditingSection(null);
        resetFormData();
      }
    } catch (error) {
      console.error('Error saving partner section:', error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsAdding(false);
    setEditingSection(null);
    resetFormData();
  };

  const handleDelete = async (section: PartnerSection) => {
    if (window.confirm('Are you sure you want to delete this partner section?')) {
      await deletePartnerSection(section.id);
    }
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
          <CardTitle>Partner Sections</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Partner Sections</CardTitle>
          <CardDescription>
            Manage partner sections on the homepage
          </CardDescription>
        </div>
        <Button onClick={handleAdd} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Section
        </Button>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {partnerSections.length === 0 ? (
            <p className="text-muted-foreground">No partner sections found. Create your first section using the Add Section button.</p>
          ) : (
            partnerSections.map((section) => (
              <Card key={section.id} className="border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <h4 className="font-medium">{section.title}</h4>
                      {section.subtitle && (
                        <p className="text-sm text-muted-foreground">{section.subtitle}</p>
                      )}
                      <div className="text-xs text-muted-foreground space-y-1">
                        {section.cta1_text && (
                          <p><strong>Button 1:</strong> {section.cta1_text} → {section.cta1_link}</p>
                        )}
                        {section.cta2_text && (
                          <p><strong>Button 2:</strong> {section.cta2_text} → {section.cta2_link}</p>
                        )}
                      </div>
                      {section.background_image && (
                        <img 
                          src={section.background_image} 
                          alt="Partner section background" 
                          className="w-20 h-12 object-cover rounded border"
                        />
                      )}
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <Button onClick={() => handleEdit(section)} size="sm" variant="outline">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => handleDelete(section)} size="sm" variant="outline">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </CardContent>

      {/* Edit/Add Dialog */}
      <Dialog open={isEditing || isAdding} onOpenChange={(open) => !open && handleCancel()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSection ? 'Edit Partner Section' : 'Add Partner Section'}</DialogTitle>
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