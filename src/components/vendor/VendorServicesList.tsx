import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useServices } from '@/hooks/useServices';
import { useAuth } from '@/contexts/AuthContext';
import { ServiceFormModal } from '@/components/services/ServiceFormModal';
import { toast } from '@/hooks/use-toast';
import { Edit, Eye, Trash2, Star, MessageSquare, Plus } from 'lucide-react';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { formatCurrency } from '@/data/currencies';
import { Service } from '@/services/servicesService';


export const VendorServicesList = () => {
  const { user } = useAuth();
  const { services, loading, fetchServices, updateService, deleteService } = useServices();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchServices(user.id);
    }
  }, [user, fetchServices]);

  const handleToggleActive = async (service: Service) => {
    const result = await updateService(service.id, { 
      isActive: !service.isActive 
    });
    
    if (result) {
      toast({
        title: "Success",
        description: `Service ${service.isActive ? 'deactivated' : 'activated'} successfully`,
      });
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    const result = await deleteService(serviceId);
    
    if (result) {
      toast({
        title: "Success",
        description: "Service deleted successfully",
      });
    }
  };

  const handleEditService = (service: Service) => {
    setSelectedService(service);
    setShowServiceModal(true);
  };

  const handleViewDetails = (service: Service) => {
    // Open service details modal or navigate to details page
    toast({
      title: "Service Details",
      description: `Viewing details for ${service.name}`,
    });
  };

  const handleViewReviews = (service: Service) => {
    // Navigate to reviews page or open reviews modal
    toast({
      title: "Service Reviews",
      description: `Viewing reviews for ${service.name}`,
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-48"></div>
                  <div className="h-3 bg-muted rounded w-32"></div>
                </div>
                <div className="flex space-x-2">
                  <div className="h-8 w-16 bg-muted rounded"></div>
                  <div className="h-8 w-16 bg-muted rounded"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Services</h2>
          <p className="text-muted-foreground">Manage your service offerings</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </div>

      {/* Services List */}
      {services.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <Plus className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-medium">No services yet</h3>
                <p className="text-muted-foreground">Create your first service to start receiving bookings</p>
              </div>
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Service
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {services.map((service) => (
            <Card key={service.id} className={!service.isActive ? 'opacity-60' : ''}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex space-x-4 flex-1">
                    {/* Service Image */}
                    {service.imageUrl && (
                      <div className="w-24 h-24 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={service.imageUrl} 
                          alt={service.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    {/* Service Info */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">{service.name}</h3>
                          {service.category && (
                            <Badge variant="secondary" className="mt-1">
                              {service.category}
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">
                            {service.currency} {service.price}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {service.durationMinutes} min
                          </p>
                        </div>
                      </div>
                      
                      {service.description && (
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      
                      {/* Reviews and Rating */}
                      <div className="flex items-center justify-between">
                        <ReviewSummary serviceId={service.id} />
                        <div className="flex items-center space-x-2">
                          <Badge variant={service.isActive ? "default" : "secondary"}>
                            {service.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex flex-col space-y-2 ml-4">
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditService(service)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(service)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewReviews(service)}
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Service</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{service.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteService(service.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete Service
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                    
                    {/* Active/Inactive Toggle */}
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={service.isActive}
                        onCheckedChange={() => handleToggleActive(service)}
                      />
                      <span className="text-xs text-muted-foreground">
                        {service.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Service Form Modal */}
      <ServiceFormModal
        open={showServiceModal}
        onOpenChange={setShowServiceModal}
        service={selectedService}
        onSuccess={() => {
          setSelectedService(null);
          if (user) {
            fetchServices(user.id);
          }
        }}
      />

      {/* Add Service Modal */}
      <ServiceFormModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onSuccess={() => {
          if (user) {
            fetchServices(user.id);
          }
        }}
      />
    </div>
  );
};