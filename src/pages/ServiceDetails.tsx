import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useServices } from '@/hooks/useServices';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { useAuth } from '@/contexts/AuthContext';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, ArrowLeft, User, Star, Calendar } from 'lucide-react';
import { BookingForm } from '@/components/appointments/BookingForm';
import { GuestCheckoutModal } from '@/components/checkout/GuestCheckoutModal';
import { useState } from 'react';

const ServiceDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { services, loading } = useServices();
  const { formatPrice } = useGlobalCurrency();
  const { user } = useAuth();
  const { getBooleanSetting } = useCMSSettings();
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);

  const service = services.find(s => s.id === id);
  const isGuestCheckoutEnabled = getBooleanSetting('allow_checkout_without_login');

  const handleBookNow = () => {
    if (!user) {
      if (isGuestCheckoutEnabled) {
        setShowGuestModal(true);
      } else {
        navigate('/auth');
      }
    } else {
      setShowBookingForm(true);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-48 mb-4" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="aspect-square bg-muted rounded-lg" />
            <div className="space-y-4">
              <div className="h-8 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
              <div className="h-6 bg-muted rounded w-1/4" />
              <div className="h-12 bg-muted rounded w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Service Not Found</h1>
        <p className="text-muted-foreground mb-6">The service you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/services')}>
          Browse Services
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{service.name}</h1>
          {service.category && (
            <Badge variant="secondary" className="mt-2">
              {service.category}
            </Badge>
          )}
        </div>
      </div>

      {/* Service Price and Key Info */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="text-3xl font-bold">
            {formatPrice(service.price)}
          </div>
          <div className="flex items-center space-x-2">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-muted-foreground">4.8 (89 reviews)</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {service.duration_minutes} minutes
          </div>
          <div className="flex items-center gap-1">
            <User className="h-4 w-4" />
            Professional Service
          </div>
        </div>
      </div>

      {/* Book Service - Prominent position for signed-in users */}
      {user && (
        <div className="mb-8">
          <Button 
            onClick={handleBookNow}
            className="w-full py-6 text-lg"
            size="lg"
          >
            <Calendar className="h-5 w-5 mr-2" />
            Book This Service
          </Button>
          
          <p className="text-sm text-muted-foreground text-center mt-2">
            Book your appointment and pay securely online
          </p>
        </div>
      )}

      {/* Service Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Service Image */}
        <div className="space-y-4">
          {service.image_url ? (
            <div className="aspect-square overflow-hidden rounded-lg border">
              <img
                src={service.image_url}
                alt={service.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
              <User className="h-24 w-24 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Service Info */}
        <div className="space-y-6">
          {service.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {service.description}
              </p>
            </div>
          )}

          {/* Service Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Service Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-1 gap-4 text-sm">
                <div>
                  <span className="font-medium">Duration:</span>
                  <span className="ml-2 text-muted-foreground">{service.duration_minutes} minutes</span>
                </div>
                <div>
                  <span className="font-medium">Category:</span>
                  <span className="ml-2 text-muted-foreground">{service.category || 'General Service'}</span>
                </div>
                <div>
                  <span className="font-medium">Service Type:</span>
                  <span className="ml-2 text-muted-foreground">In-Person Appointment</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Book Service for non-authenticated users */}
          {!user && (
            <div className="space-y-4">
              <Button 
                onClick={handleBookNow}
                className="w-full py-6 text-lg"
                size="lg"
              >
                <Calendar className="h-5 w-5 mr-2" />
                Book This Service
              </Button>
              
              <p className="text-sm text-muted-foreground text-center">
                Book your appointment and pay securely online
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && service && (
        <BookingForm
          service={service}
          onClose={() => setShowBookingForm(false)}
        />
      )}

      {/* Guest Checkout Modal */}
      {showGuestModal && (
        <GuestCheckoutModal
          isOpen={showGuestModal}
          onClose={() => setShowGuestModal(false)}
          onGuestCheckout={() => {
            setShowGuestModal(false);
            setShowBookingForm(true);
          }}
          onSignInCheckout={() => navigate('/auth')}
        />
      )}
    </div>
  );
};

export default ServiceDetails;