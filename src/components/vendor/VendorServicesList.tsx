import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useServices } from '@/hooks/useServices';
import { useAuth } from '@/contexts/AuthContext';
import { ServiceFormModal } from '@/components/services/ServiceFormModal';
import { ServiceViewModal } from '@/components/services/ServiceViewModal';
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
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchServices(user.id);
    }
  }, [user, fetchServices]);

  console.log(services);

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
    setSelectedService(service);
    setShowViewModal(true);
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
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id} className={!service.isActive ? 'opacity-60' : ''}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      {service.imageUrl && (
                        <div className="w-12 h-12 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                          <img 
                            src={service.imageUrl} 
                            alt={service.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{service.name}</p>
                        {service.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {service.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {service.serviceCategory && (
                      <Badge variant="secondary">
                        {service.serviceCategory.name}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">
                      {service.currency} {service.price}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {service.durationMinutes} min
                    </span>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={service.isActive}
                      onCheckedChange={() => handleToggleActive(service)}
                    />
                  </TableCell>
                  <TableCell>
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
                      {/* <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewReviews(service)}
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Button> */}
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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

      {/* View Service Modal */}
      <ServiceViewModal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        service={selectedService}
      />
    </div>
  );
};