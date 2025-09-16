import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { useStaff } from "@/hooks/useStaff";
import { Staff, CreateStaffData, UpdateStaffData } from "@/services/servicesService";
import { servicesService } from "@/services/servicesService";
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
    imageUrl: staff?.imageUrl || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [specialtyInput, setSpecialtyInput] = useState('');
  
  const { createStaff, updateStaff } = useStaff();
  const { user } = useAuth();

  // Specialty tag handling functions
  const addSpecialty = () => {
    const trimmedSpecialty = specialtyInput.trim();
    if (trimmedSpecialty && !formData.specialties?.includes(trimmedSpecialty)) {
      setFormData(prev => ({
        ...prev,
        specialties: [...(prev.specialties || []), trimmedSpecialty]
      }));
      setSpecialtyInput('');
    }
  };

  const removeSpecialty = (specialtyToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties?.filter(specialty => specialty !== specialtyToRemove) || []
    }));
  };

  const handleSpecialtyKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSpecialty();
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const imageUrl = await servicesService.uploadImage(file, 'staff');
      setFormData(prev => ({ ...prev, imageUrl }));
      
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


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (staff) {
        // Update existing staff
        const success = await updateStaff(staff.id, formData as UpdateStaffData);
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
            {formData.imageUrl ? (
              <div className="relative w-32 h-32">
                <img 
                  src={formData.imageUrl} 
                  alt="Staff preview" 
                  className="w-full h-full object-cover rounded-lg border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                  onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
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

            {/* Specialties Input */}
            <div className="space-y-3">
              <Label>Specialties</Label>
              <p className="text-sm text-muted-foreground">
                Add specialties or skills this staff member has (e.g., "Hair Styling", "Massage Therapy", "Consultation")
              </p>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter a specialty and press Enter"
                    value={specialtyInput}
                    onChange={(e) => setSpecialtyInput(e.target.value)}
                    onKeyPress={handleSpecialtyKeyPress}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addSpecialty}
                    disabled={!specialtyInput.trim()}
                  >
                    Add
                  </Button>
                </div>
                {formData.specialties && formData.specialties.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.specialties.map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {specialty}
                        <button
                          type="button"
                          onClick={() => removeSpecialty(specialty)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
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