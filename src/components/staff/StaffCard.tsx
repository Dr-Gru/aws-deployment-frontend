import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Edit, Trash2 } from "lucide-react";
import { Staff } from "@/services/servicesService";

interface StaffCardProps {
  staff: Staff;
  onEdit?: (staff: Staff) => void;
  onDelete?: (staffId: string) => void;
  showActions?: boolean;
}

export const StaffCard = ({ staff, onEdit, onDelete, showActions = true }: StaffCardProps) => {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={staff.imageUrl} alt={staff.name} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(staff.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-lg">{staff.name}</CardTitle>
            <div className="flex flex-wrap gap-1 mt-2">
              {staff.specialties && staff.specialties.length > 0 ? (
                staff.specialties.map((specialty, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {specialty}
                  </Badge>
                ))
              ) : (
                <Badge variant="outline" className="text-xs">
                  General Services
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {staff.bio && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {staff.bio}
          </p>
        )}
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-4 w-4" />
          <span>
            {staff.specialties?.length || 0} specialt{staff.specialties?.length === 1 ? 'y' : 'ies'}
          </span>
        </div>
        
        {showActions && (onEdit || onDelete) && (
          <div className="flex gap-2 pt-2 border-t">
            {onEdit && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onEdit(staff)}
                className="flex-1"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onDelete(staff.id)}
                className="flex-1 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};