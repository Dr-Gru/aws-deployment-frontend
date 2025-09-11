import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServices } from '@/hooks/useServices';
import { Service, CreateServiceData } from '@/services/servicesService';
import { useStaff } from '@/hooks/useStaff';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { toast } from '@/hooks/use-toast';
import { Upload, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';

interface ServiceFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: Service;
  onSuccess?: () => void;
}

const deliveryMethods = [
  { value: 'vendor_location', label: 'At vendor location' },
  { value: 'client_location', label: 'At client location' },
  { value: 'online', label: 'Online' },
];


export const ServiceFormModal = ({ open, onOpenChange, service, onSuccess }: ServiceFormModalProps) => {
  const { createService, updateService } = useServices();
  const { staff, fetchStaff } = useStaff();
  const { categories, getRootCategories, getChildCategories } = useServiceCategories();
  const { currency, formatPrice } = useGlobalCurrency();
  const [imageUrl, setImageUrl] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<string[]>([]);
  const [selectedDeliveryMethods, setSelectedDeliveryMethods] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [selectedActualService, setSelectedActualService] = useState<string>('');
  const [customCategory, setCustomCategory] = useState('');
  const [customSubcategory, setCustomSubcategory] = useState('');
  const [customActualService, setCustomActualService] = useState('');
  const [isDraft, setIsDraft] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const { user } = useAuth();
  const vendorId = user?.id;

  const form = useForm<CreateServiceData>({
    defaultValues: {
      name: '',
      category: '',
      description: '',
      price: 0,
      durationMinutes: 60,
      imageUrl: '',
      categoryId: undefined,
      subcategoryId: undefined,
      actualServiceId: undefined,
      tags: [],
    },
  });

  // Initialize form with service data when editing
  useEffect(() => {
    if (service && open) {
      form.reset({
        name: service.name || '',
        category: service.category || '',
        description: service.description || '',
        price: service.price || 0,
        durationMinutes: service.durationMinutes || 60,
        imageUrl: service.imageUrl || '',
        categoryId: service.categoryId,
        subcategoryId: service.subcategoryId,
        actualServiceId: service.actualServiceId,
        tags: service.tags || [],
      });
      setImageUrl(service.imageUrl || '');
      setSelectedDeliveryMethods(service.metadata?.delivery_methods || []);
      
      // Set category first, then subcategory and actual service
      setSelectedCategory(service.categoryId || '');
      setSelectedSubcategory(service.subcategoryId || '');
      setSelectedActualService(service.actualServiceId || '');
      
      setTags(service.tags || []);
      setIsDraft(!service.isActive);
    } else if (!service && open) {
      // Reset form for new service
      form.reset({
        name: '',
        category: '',
        description: '',
        price: 0,
        durationMinutes: 60,
        imageUrl: '',
        categoryId: undefined,
        subcategoryId: undefined,
        actualServiceId: undefined,
        tags: [],
      });
      setImageUrl('');
      setSelectedStaff([]);
      setSelectedDeliveryMethods([]);
      setSelectedCategory('');
      setSelectedSubcategory('');
      setSelectedActualService('');
      setCustomCategory('');
      setCustomSubcategory('');
      setCustomActualService('');
      setTags([]);
      setTagInput('');
      setIsDraft(false);
    }
  }, [service, open, form]);

  // Fetch staff when modal opens and auto-link based on categories
  useEffect(() => {
    if (open) {
      fetchStaff(vendorId);
    }
  }, [open, fetchStaff, vendorId]);

  // Set staff from service metadata when editing
  useEffect(() => {
    if (service && service.metadata?.assigned_staff) {
      setSelectedStaff(service.metadata.assigned_staff);
    }
  }, [service]);

  // Auto-link staff based on selected categories (only for new services)
  useEffect(() => {
    if (!service && (selectedCategory || selectedSubcategory)) {
      const matchingStaff: string[] = [];
      
      staff.forEach(member => {
        if (member.specialties) {
          const hasMatchingSpecialty = member.specialties.some(specialty => {
            // Check if specialty matches selected category or subcategory
            const category = categories.find(cat => cat.name === specialty);
            if (category) {
              return category.id === selectedCategory || category.id === selectedSubcategory;
            }
            return false;
          });
          
          if (hasMatchingSpecialty) {
            matchingStaff.push(member.id);
          }
        }
      });
      
      setSelectedStaff(matchingStaff);
    }
  }, [selectedCategory, selectedSubcategory, staff, categories, service]);

  // Handle category selection changes
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory('');
    setSelectedActualService('');
    setCustomSubcategory('');
    setCustomActualService('');
  };

  const handleSubcategoryChange = (subcategoryId: string) => {
    setSelectedSubcategory(subcategoryId);
    setSelectedActualService('');
    setCustomActualService('');
  };

  // Get filtered categories
  const rootCategories = getRootCategories();
  const subcategories = selectedCategory ? getChildCategories(selectedCategory) : [];
  const actualServices = selectedSubcategory ? getChildCategories(selectedSubcategory) : [];

  const onSubmit = async (data: CreateServiceData) => {
    // Validation for custom fields
    if (selectedCategory === 'other' && !customCategory.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a custom category name",
        variant: "destructive",
      });
      return;
    }

    if (selectedSubcategory === 'other' && !customSubcategory.trim()) {
      toast({
        title: "Validation Error", 
        description: "Please enter a custom subcategory name",
        variant: "destructive",
      });
      return;
    }

    if (selectedActualService === 'other' && !customActualService.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a custom service name",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const serviceData = {
        ...data,
        currency,
        imageUrl: imageUrl,
        price: typeof data.price === 'number' ? data.price : parseFloat(data.price),
        deliveryMethod: selectedDeliveryMethods.join(','),
        categoryId: selectedCategory === 'other' ? null : (selectedCategory || null),
        subcategoryId: selectedSubcategory === 'other' ? null : (selectedSubcategory || null),
        actualServiceId: selectedActualService === 'other' ? null : (selectedActualService || null),
        tags: tags,
        metadata: {
          assigned_staff: selectedStaff,
          delivery_methods: selectedDeliveryMethods,
          custom_category: selectedCategory === 'other' ? customCategory : null,
          custom_subcategory: selectedSubcategory === 'other' ? customSubcategory : null,
          custom_actual_service: selectedActualService === 'other' ? customActualService : null,
        }
      };

      console.log('🔧 SERVICE DATA BEING SAVED:', serviceData);

      let result;
      if (service) {
        result = await updateService(service.id, serviceData);
      } else {
        result = await createService(serviceData);
      }

      if (result !== null && result !== false) {
        toast({
          title: "Success",
          description: `Service ${service ? 'updated' : 'created'} successfully${isDraft ? ' as draft' : ''}`,
        });
        onSuccess?.();
        onOpenChange(false);
        form.reset();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${service ? 'update' : 'create'} service`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please log in to upload images",
          variant: "destructive",
        });
        return;
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('services')
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('services')
        .getPublicUrl(fileName);

      setImageUrl(publicUrl);
      console.log('🖼️ SERVICE IMAGE UPLOADED:', publicUrl);
      
      toast({
        title: "Image uploaded",
        description: "Service image uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const removeImage = () => {
    setImageUrl('');
  };

  // Tag handling functions
  const addTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {service ? 'Edit Service' : 'Add New Service'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Service Title */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter service title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name="categoryId"
              rules={{ required: "Category is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category *</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      handleCategoryChange(value);
                    }} 
                    value={selectedCategory || field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {rootCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Custom Category Input */}
            {selectedCategory === 'other' && (
              <FormItem>
                <FormLabel>Custom Category *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter custom category" 
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                  />
                </FormControl>
              </FormItem>
            )}

            {/* Subcategory */}
            <FormField
              control={form.control}
              name="subcategoryId"
              rules={{ required: "Subcategory is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subcategory *</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      handleSubcategoryChange(value);
                    }} 
                    value={selectedSubcategory || field.value}
                    disabled={!selectedCategory}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select subcategory" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {subcategories.map((subcategory) => (
                        <SelectItem key={subcategory.id} value={subcategory.id}>
                          {subcategory.name}
                        </SelectItem>
                      ))}
                      {selectedCategory && (
                        <SelectItem value="other">Other</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Custom Subcategory Input */}
            {selectedSubcategory === 'other' && (
              <FormItem>
                <FormLabel>Custom Subcategory *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter custom subcategory" 
                    value={customSubcategory}
                    onChange={(e) => setCustomSubcategory(e.target.value)}
                  />
                </FormControl>
              </FormItem>
            )}

            {/* Actual Service */}
            <FormField
              control={form.control}
              name="actualServiceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Actual Service (Optional)</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedActualService(value);
                    }} 
                    value={selectedActualService || field.value}
                    disabled={!selectedSubcategory}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select specific service" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {actualServices.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name}
                        </SelectItem>
                      ))}
                      {selectedSubcategory && (
                        <SelectItem value="other">Other</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Custom Actual Service Input */}
            {selectedActualService === 'other' && (
              <FormItem>
                <FormLabel>Custom Service</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter custom service" 
                    value={customActualService}
                    onChange={(e) => setCustomActualService(e.target.value)}
                  />
                </FormControl>
              </FormItem>
            )}

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe your service..." 
                      className="min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Price */}
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price *</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        {...field}
                        // onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Duration */}
              <FormField
                control={form.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Duration (minutes) *</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="60" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 60)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Delivery Method */}
            <div className="space-y-3">
              <FormLabel>Delivery Method</FormLabel>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {deliveryMethods.map((method) => (
                  <div key={method.value} className="flex items-center space-x-2">
                    <Checkbox 
                      id={method.value}
                      checked={selectedDeliveryMethods.includes(method.value)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedDeliveryMethods([...selectedDeliveryMethods, method.value]);
                        } else {
                          setSelectedDeliveryMethods(selectedDeliveryMethods.filter(m => m !== method.value));
                        }
                      }}
                    />
                    <label htmlFor={method.value} className="text-sm">
                      {method.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags Input */}
            <div className="space-y-3">
              <FormLabel>Tags</FormLabel>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter a tag and press Enter"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={handleTagKeyPress}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addTag}
                    disabled={!tagInput.trim()}
                  >
                    Add
                  </Button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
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

            {/* Service Image Upload */}
            <div className="space-y-3">
              <FormLabel>Service Image</FormLabel>
              {imageUrl ? (
                <Card className="p-4">
                  <div className="relative">
                    <img 
                      src={imageUrl} 
                      alt="Service" 
                      className="w-full h-48 object-cover rounded"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="p-8 border-dashed">
                  <div className="text-center">
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Click to upload service image
                      </p>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="image-upload"
                      />
                      <label htmlFor="image-upload">
                        <Button type="button" variant="outline" asChild>
                          <span>Choose File</span>
                        </Button>
                      </label>
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {/* Team Members (if available) */}
            {staff.length > 0 && (
              <div className="space-y-3">
                <FormLabel>Assignable Team Members (Optional)</FormLabel>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {staff.map((member) => (
                    <div key={member.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={member.id}
                        checked={selectedStaff.includes(member.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedStaff([...selectedStaff, member.id]);
                          } else {
                            setSelectedStaff(selectedStaff.filter(id => id !== member.id));
                          }
                        }}
                      />
                      <label htmlFor={member.id} className="text-sm">
                        {member.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Publish/Draft Toggle */}
            {/* <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <p className="font-medium">Save as Draft</p>
                <p className="text-sm text-muted-foreground">
                  Save without publishing. You can publish later.
                </p>
              </div>
              <Switch
                checked={isDraft}
                onCheckedChange={setIsDraft}
              />
            </div> */}

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : (service ? 'Update Service' : 'Create Service')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};