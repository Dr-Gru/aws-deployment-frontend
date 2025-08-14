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
  
  const { createStaff, updateStaff } = useStaff();
  const { categories, getRootCategories, getChildCategories } = useServiceCategories();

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

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="image_url">Profile Image URL (Optional)</Label>
            <Input
              id="image_url"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={formData.image_url}
              onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
            />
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