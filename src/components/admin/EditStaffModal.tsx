import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';
import { StaffAssignment } from '@/services/staffAssignmentsService';
import { Settings, Users } from 'lucide-react';

interface EditStaffModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffAssignment: StaffAssignment | null;
  onSuccess?: () => void;
}

const rolePermissions = {
  support: {
    manage_users: false,
    manage_products: true,
    manage_orders: true,
    manage_tickets: true,
    view_analytics: true,
    manage_payments: false,
    manage_settings: false,
  },
  business_dev: {
    manage_users: false,
    manage_products: true,
    manage_orders: true,
    manage_tickets: false,
    view_analytics: true,
    manage_payments: true,
    manage_settings: false,
  },
};

const defaultPermissions = {
  manage_users: false,
  manage_products: false,
  manage_orders: false,
  manage_tickets: false,
  view_analytics: false,
  manage_payments: false,
  manage_settings: false,
};

export const EditStaffModal = ({ open, onOpenChange, staffAssignment, onSuccess }: EditStaffModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    role: 'support' as 'support' | 'business_dev',
    permissions: defaultPermissions,
  });
  const { toast } = useToast();
  const { updateStaffAssignment } = useStaffAssignments();

  // Initialize form data when staff assignment changes
  useEffect(() => {
    if (staffAssignment) {
      setFormData({
        role: staffAssignment.role as 'support' | 'business_dev',
        permissions: staffAssignment.permissions || defaultPermissions,
      });
    }
  }, [staffAssignment]);

  const handleRoleChange = (role: 'support' | 'business_dev') => {
    setFormData(prev => ({
      ...prev,
      role,
      permissions: rolePermissions[role] || defaultPermissions,
    }));
  };

  const handlePermissionChange = (permission: keyof typeof defaultPermissions, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: checked,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffAssignment) return;

    setIsSubmitting(true);

    try {
      const result = await updateStaffAssignment(staffAssignment.id, {
        role: formData.role,
        permissions: formData.permissions,
      });

      if (result) {
        onOpenChange(false);
        onSuccess?.();
      }
    } catch (error) {
      console.error('Error updating staff member:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update staff member",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!staffAssignment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Edit Staff Member</DialogTitle>
          <DialogDescription>
            Update role and permissions for {staffAssignment.user?.fullName || staffAssignment.user?.email}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Information (Read-only) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">User Information</CardTitle>
              <CardDescription>
                User details cannot be changed here
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Full Name</Label>
                  <Input
                    value={staffAssignment.user?.fullName || 'No name'}
                    disabled
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    value={staffAssignment.user?.email || 'No email'}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Role Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Role & Permissions</CardTitle>
              <CardDescription>
                Select the staff member's role and customize their permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Role *</Label>
                <Select value={formData.role} onValueChange={handleRoleChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="support">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Support Staff
                      </div>
                    </SelectItem>
                    <SelectItem value="business_dev">
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        Business Development
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Role Descriptions */}
              <div className="space-y-2">
                {formData.role === 'support' && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Support Staff:</strong> Handle customer tickets, manage orders, and provide customer support.
                    </p>
                  </div>
                )}
                {formData.role === 'business_dev' && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      <strong>Business Development:</strong> Manage partners, products, and business growth initiatives.
                    </p>
                  </div>
                )}
              </div>

              {/* Custom Permissions */}
              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(formData.permissions).map(([permission, checked]) => (
                    <div key={permission} className="flex items-center space-x-2">
                      <Checkbox
                        id={permission}
                        checked={checked}
                        onCheckedChange={(checked) => 
                          handlePermissionChange(permission as keyof typeof defaultPermissions, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={permission}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {permission.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Update Staff Member'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
