import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Service } from '@/services/servicesService';
import { useStaff } from '@/hooks/useStaff';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { Clock, MapPin, Users, Tag, DollarSign } from 'lucide-react';

interface ServiceViewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
}

export const ServiceViewModal = ({ open, onOpenChange, service }: ServiceViewModalProps) => {
  const { staff } = useStaff();
  const { categories, getCategoryById } = useServiceCategories();

  console.log('service***', service)

  if (!service) return null;

  const assignedStaff = staff.filter(member => 
    service.metadata?.assigned_staff?.includes(member.id)
  );

//   const category = getCategoryById(service.categoryId);
//   const subcategory = getCategoryById(service.subcategoryId);
//   const actualService = getCategoryById(service.actualServiceId);

  const deliveryMethods = service.metadata?.delivery_methods || [];
  const deliveryMethodLabels = {
    'vendor_location': 'At vendor location',
    'client_location': 'At client location',
    'online': 'Online'
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{service.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Service Image */}
          {service.imageUrl && (
            <div className="w-full h-64 bg-muted rounded-lg overflow-hidden">
              <img 
                src={service.imageUrl} 
                alt={service.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Service Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Price</label>
                  <p className="text-lg font-semibold">{service.currency} {service.price}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Duration</label>
                  <p className="text-lg font-semibold flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {service.durationMinutes} minutes
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">
                    <Badge variant={service.isActive ? "default" : "secondary"}>
                      {service.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-sm">{new Date(service.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {service.description && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <p className="mt-1 text-sm leading-relaxed">{service.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Categories */}
          <Card>
            <CardHeader>
              <CardTitle>Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {service.serviceCategory && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <Badge variant="outline" className="mt-1">{service.serviceCategory.name}</Badge>
                </div>
              )}
              {service.serviceSubcategory && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Subcategory</label>
                  <Badge variant="outline" className="mt-1">{service.serviceSubcategory.name}</Badge>
                </div>
              )}
              {/* {actualService && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Specific Service</label>
                  <Badge variant="outline" className="mt-1">{actualService.name}</Badge>
                </div>
              )} */}
            </CardContent>
          </Card>

          {/* Delivery Methods */}
          {deliveryMethods.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Methods
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {deliveryMethods.map((method) => (
                    <Badge key={method} variant="secondary">
                      {deliveryMethodLabels[method as keyof typeof deliveryMethodLabels] || method}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assigned Staff */}
          {assignedStaff.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Assigned Staff
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignedStaff.map((member) => (
                    <div key={member.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                      {member.imageUrl && (
                        <div className="w-12 h-12 bg-muted rounded-full overflow-hidden">
                          <img 
                            src={member.imageUrl} 
                            alt={member.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-medium">{member.name}</p>
                        {member.bio && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{member.bio}</p>
                        )}
                        {member.specialties && member.specialties.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {member.specialties.slice(0, 3).map((specialty, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                            {member.specialties.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{member.specialties.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {service.tags && service.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {service.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Custom Fields */}
          {(service.metadata?.custom_category || service.metadata?.custom_subcategory || service.metadata?.custom_actual_service) && (
            <Card>
              <CardHeader>
                <CardTitle>Custom Fields</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {service.metadata?.custom_category && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Custom Category</label>
                    <p className="text-sm">{service.metadata.custom_category}</p>
                  </div>
                )}
                {service.metadata?.custom_subcategory && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Custom Subcategory</label>
                    <p className="text-sm">{service.metadata.custom_subcategory}</p>
                  </div>
                )}
                {service.metadata?.custom_actual_service && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Custom Service</label>
                    <p className="text-sm">{service.metadata.custom_actual_service}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
