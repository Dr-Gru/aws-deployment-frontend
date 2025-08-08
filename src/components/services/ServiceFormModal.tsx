import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServices, CreateServiceData } from '@/hooks/useServices';
import { useStaff } from '@/hooks/useStaff';
import { toast } from '@/hooks/use-toast';
import { Upload, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';

interface ServiceFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: any;
  onSuccess?: () => void;
}

const deliveryMethods = [
  { value: 'vendor_location', label: 'At vendor location' },
  { value: 'client_location', label: 'At client location' },
  { value: 'online', label: 'Online' },
];

const serviceCategories = [
  'Beauty & Wellness',
  'Hair Care',
  'Skin Care',
  'Nail Care',
  'Massage',
  'Fitness',
  'Makeup',
  'Consulting',
  'Other'
];

export const ServiceFormModal = ({ open, onOpenChange, service, onSuccess }: ServiceFormModalProps) => {
  const { createService, updateService } = useServices();
  const { staff, fetchStaff } = useStaff();
  const [imageUrl, setImageUrl] = useState(service?.image_url || '');
  const [selectedStaff, setSelectedStaff] = useState<string[]>([]);
  const [selectedDeliveryMethods, setSelectedDeliveryMethods] = useState<string[]>([]);
  const [isDraft, setIsDraft] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CreateServiceData>({
    defaultValues: {
      name: service?.name || '',
      category: service?.category || '',
      description: service?.description || '',
      price: service?.price || 0,
      duration_minutes: service?.duration_minutes || 60,
      currency: service?.currency || 'USD',
      image_url: service?.image_url || '',
    },
  });

  // Reset form when service changes
  useEffect(() => {
    if (service) {
      form.reset({
        name: service.name || '',
        category: service.category || '',
        description: service.description || '',
        price: service.price || 0,
        duration_minutes: service.duration_minutes || 60,
        currency: service.currency || 'USD',
        image_url: service.image_url || '',
      });
      setImageUrl(service.image_url || '');
      
      // Reset other form states
      if (service.metadata?.delivery_methods) {
        setSelectedDeliveryMethods(service.metadata.delivery_methods);
      }
      if (service.metadata?.assigned_staff) {
        setSelectedStaff(service.metadata.assigned_staff);
      }
    } else {
      // Reset form for new service
      form.reset({
        name: '',
        category: '',
        description: '',
        price: 0,
        duration_minutes: 60,
        currency: 'USD',
        image_url: '',
      });
      setImageUrl('');
      setSelectedDeliveryMethods([]);
      setSelectedStaff([]);
    }
  }, [service, form]);

  // Fetch staff when modal opens
  useEffect(() => {
    if (open) {
      fetchStaff();
    }
  }, [open, fetchStaff]);

  const onSubmit = async (data: CreateServiceData) => {
    setIsLoading(true);
    try {
      const serviceData = {
        ...data,
        image_url: imageUrl,
        delivery_method: selectedDeliveryMethods.join(','),
        metadata: {
          assigned_staff: selectedStaff,
          delivery_methods: selectedDeliveryMethods,
        },
        is_active: !isDraft
      };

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

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real implementation, upload to storage service
      // For now, create a mock URL
      const mockUrl = URL.createObjectURL(file);
      setImageUrl(mockUrl);
    }
  };

  const removeImage = () => {
    setImageUrl('');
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
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {serviceCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Duration */}
              <FormField
                control={form.control}
                name="duration_minutes"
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
            <div className="flex items-center justify-between p-4 border rounded-lg">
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
            </div>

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