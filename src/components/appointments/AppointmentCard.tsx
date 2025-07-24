import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, DollarSign, User, MapPin } from "lucide-react";
import { format } from "date-fns";
import { Appointment } from "@/hooks/useAppointments";

interface AppointmentCardProps {
  appointment: Appointment;
  onStatusChange?: (id: string, status: string) => void;
  showActions?: boolean;
  userRole?: 'client' | 'vendor';
}

export const AppointmentCard = ({ 
  appointment, 
  onStatusChange, 
  showActions = true,
  userRole = 'client'
}: AppointmentCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed": return "default";
      case "pending": return "secondary";
      case "completed": return "outline";
      case "cancelled": return "destructive";
      default: return "secondary";
    }
  };

  const getStatusActions = (status: string) => {
    if (!showActions || !onStatusChange) return null;

    switch (status.toLowerCase()) {
      case "pending":
        return userRole === 'vendor' ? (
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onStatusChange(appointment.id, "confirmed")}
            >
              Confirm
            </Button>
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => onStatusChange(appointment.id, "cancelled")}
            >
              Cancel
            </Button>
          </div>
        ) : null;
      
      case "confirmed":
        return userRole === 'vendor' ? (
          <div className="flex gap-2">
            <Button 
              size="sm"
              onClick={() => onStatusChange(appointment.id, "completed")}
            >
              Mark Complete
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onStatusChange(appointment.id, "cancelled")}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => onStatusChange(appointment.id, "cancelled")}
          >
            Cancel
          </Button>
        );
      
      default:
        return null;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Service Appointment</CardTitle>
            <Badge variant={getStatusColor(appointment.status)}>
              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
            </Badge>
          </div>
          <div className="text-right">
            <div className="flex items-center text-lg font-bold">
              <DollarSign className="h-4 w-4" />
              {appointment.total_amount}
            </div>
            <span className="text-xs text-muted-foreground">{appointment.currency}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{format(new Date(appointment.appointment_date), "PPP")}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(new Date(appointment.appointment_date), "p")} 
              ({appointment.duration_minutes} min)
            </span>
          </div>
          
          {userRole === 'vendor' && (
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>Client ID: {appointment.client_id.slice(0, 8)}...</span>
            </div>
          )}
          
          {userRole === 'client' && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>Vendor ID: {appointment.vendor_id.slice(0, 8)}...</span>
            </div>
          )}
        </div>
        
        {appointment.notes && (
          <div className="p-3 bg-muted rounded-md">
            <p className="text-sm">
              <span className="font-medium">Notes: </span>
              {appointment.notes}
            </p>
          </div>
        )}
        
        {getStatusActions(appointment.status)}
      </CardContent>
    </Card>
  );
};