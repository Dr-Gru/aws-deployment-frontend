import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Plus } from "lucide-react";
import { Staff, CreateStaffData, useStaff } from "@/hooks/useStaff";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface StaffFormProps {
  staff?: Staff;
  onClose: () => void;
  onSuccess?: () => void;
}

export const StaffForm = ({ staff, onClose, onSuccess }: StaffFormProps) => {
  const [formData, setFormData] = useState<CreateStaffData>({
    name: staff?.name || '',
    bio: staff?.bio || '',
    specialties: staff?.specialties || [],
    image_url: staff?.image_url || '',
  });
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const { createStaff, updateStaff } = useStaff();
  const { categories, getRootCategories, getChildCategories } = useServiceCategories();
  const { user } = useAuth();

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('cms-assets')
        .upload(`staff/${fileName}`, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('cms-assets')
        .getPublicUrl(`staff/${fileName}`);

      setFormData(prev => ({ ...prev, image_url: publicUrl }));
      
      toast({
        title: "Image uploaded",
        description: "Staff image uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    // Parse existing specialties on load if editing
    if (staff?.specialties) {
      const categoryIds: string[] = [];
      const subcategoryIds: string[] = [];
      
      staff.specialties.forEach(specialty => {
        // Check if specialty matches a category or subcategory name
        const matchingCategory = categories.find(cat => cat.name === specialty);
        if (matchingCategory) {
          if (matchingCategory.level === 1) {
            categoryIds.push(matchingCategory.id);
          } else if (matchingCategory.level === 2) {
            subcategoryIds.push(matchingCategory.id);
          }
        }
      });
      
      setSelectedCategories(categoryIds);
      setSelectedSubcategories(subcategoryIds);
    }
  }, [staff, categories]);

  // Update specialties when categories/subcategories change
  useEffect(() => {
    const specialtyNames: string[] = [];
    
    // Add selected category names
    selectedCategories.forEach(categoryId => {
      const category = categories.find(cat => cat.id === categoryId);
      if (category) specialtyNames.push(category.name);
    });
    
    // Add selected subcategory names
    selectedSubcategories.forEach(subcategoryId => {
      const subcategory = categories.find(cat => cat.id === subcategoryId);
      if (subcategory) specialtyNames.push(subcategory.name);
    });
    
    setFormData(prev => ({
      ...prev,
      specialties: specialtyNames
    }));
  }, [selectedCategories, selectedSubcategories, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (staff) {
        // Update existing staff
        const success = await updateStaff(staff.id, formData);
        if (success) {
          onSuccess?.();
          onClose();
        }
      } else {
        // Create new staff
        const result = await createStaff(formData);
        if (result) {
          onSuccess?.();
          onClose();
        }
      }
    } catch (error) {
      console.error('Error saving staff:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategoryToggle = (categoryId: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories(prev => [...prev, categoryId]);
    } else {
      setSelectedCategories(prev => prev.filter(id => id !== categoryId));
    }
  };

  const handleSubcategoryToggle = (subcategoryId: string, checked: boolean) => {
    if (checked) {
      setSelectedSubcategories(prev => [...prev, subcategoryId]);
    } else {
      setSelectedSubcategories(prev => prev.filter(id => id !== subcategoryId));
    }
  };

  const rootCategories = getRootCategories();
  const availableSubcategories = selectedCategories.flatMap(categoryId => 
    getChildCategories(categoryId)
  );

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{staff ? 'Edit Staff Member' : 'Add Staff Member'}</CardTitle>
        <CardDescription>
          {staff ? 'Update staff member information' : 'Add a new team member to your staff'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="Staff member's full name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image_upload">Profile Image (Optional)</Label>
            {formData.image_url ? (
              <div className="relative w-32 h-32">
                <img 
                  src={formData.image_url} 
                  alt="Staff preview" 
                  className="w-full h-full object-cover rounded-lg border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                  onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                <div className="text-center">
                  <Plus className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Upload staff image
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="mt-2"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio (Optional)</Label>
            <Textarea
              id="bio"
              placeholder="Brief description about the staff member..."
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              rows={4}
            />
          </div>

            {/* Service Category Specialties */}
            <div className="space-y-4">
              <Label>Service Specialties</Label>
              <p className="text-sm text-muted-foreground">
                Select the service categories this staff member specializes in
              </p>
              
              {/* Main Categories */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Categories</Label>
                <div className="grid grid-cols-2 gap-3">
                  {rootCategories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={category.id}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={(checked) => 
                          handleCategoryToggle(category.id, checked as boolean)
                        }
                      />
                      <Label htmlFor={category.id} className="text-sm cursor-pointer">
                        {category.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subcategories */}
              {availableSubcategories.length > 0 && (
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Subcategories</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {availableSubcategories.map((subcategory) => (
                      <div key={subcategory.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={subcategory.id}
                          checked={selectedSubcategories.includes(subcategory.id)}
                          onCheckedChange={(checked) => 
                            handleSubcategoryToggle(subcategory.id, checked as boolean)
                          }
                        />
                        <Label htmlFor={subcategory.id} className="text-sm cursor-pointer">
                          {subcategory.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Specialties Display */}
              {formData.specialties && formData.specialties.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Selected Specialties</Label>
                  <div className="flex flex-wrap gap-2">
                    {formData.specialties.map((specialty, index) => (
                      <Badge key={index} variant="secondary">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={!formData.name.trim() || isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (staff ? 'Update Staff' : 'Add Staff')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};