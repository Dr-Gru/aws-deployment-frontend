import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';
import { useAuth } from '@/contexts/AuthContext';
import { UserSelector } from '@/components/admin/UserSelector';
import { User as UserType } from '@/services/usersService';
import { Plus, Users, Shield, Settings } from 'lucide-react';

interface StaffFormData {
  selectedUser: UserType | null;
  role: 'support' | 'business_dev';
  permissions: {
    manage_users: boolean;
    manage_products: boolean;
    manage_orders: boolean;
    manage_tickets: boolean;
    view_analytics: boolean;
    manage_payments: boolean;
    manage_settings: boolean;
  };
}

interface StaffFormProps {
  onSuccess?: () => void;
}

const defaultPermissions = {
  manage_users: false,
  manage_products: false,
  manage_orders: false,
  manage_tickets: false,
  view_analytics: false,
  manage_payments: false,
  manage_settings: false,
};

const rolePermissions = {
  admin: {
    manage_users: true,
    manage_products: true,
    manage_orders: true,
    manage_tickets: true,
    view_analytics: true,
    manage_payments: true,
    manage_settings: true,
  },
  support: {
    manage_users: false,
    manage_products: false,
    manage_orders: true,
    manage_tickets: true,
    view_analytics: false,
    manage_payments: false,
    manage_settings: false,
  },
  business_dev: {
    manage_users: true,
    manage_products: true,
    manage_orders: true,
    manage_tickets: false,
    view_analytics: true,
    manage_payments: false,
    manage_settings: false,
  },
};

export const StaffForm = ({ onSuccess }: StaffFormProps) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<StaffFormData>({
    selectedUser: null,
    role: 'support',
    permissions: defaultPermissions,
  });
  const { toast } = useToast();
  const { createStaffAssignment } = useStaffAssignments();
  const { user } = useAuth();

  const handleUserSelect = (selectedUser: UserType | null) => {
    setFormData(prev => ({
      ...prev,
      selectedUser,
    }));
  };

  const handleRoleChange = (role: StaffFormData['role']) => {
    setFormData(prev => ({
      ...prev,
      role,
      permissions: rolePermissions[role],
    }));
  };

  const handlePermissionChange = (permission: keyof StaffFormData['permissions'], checked: boolean) => {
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
    setIsSubmitting(true);

    try {
      if (!user) {
        throw new Error('User must be authenticated to create staff assignments');
      }

      if (!formData.selectedUser) {
        throw new Error('Please select a user to assign as staff');
      }

      // Create staff assignment using the selected user ID
      const result = await createStaffAssignment({
        userId: formData.selectedUser.id,
        role: formData.role,
        permissions: formData.permissions, // Send permissions as object
        isActive: true,
      });

      if (result) {
        // Reset form
        setFormData({
          selectedUser: null,
          role: 'support',
          permissions: defaultPermissions,
        });

        setOpen(false);
        onSuccess?.();
      }

    } catch (error) {
      console.error('Error adding staff member:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add staff member",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Staff Member
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Staff Member</DialogTitle>
          <DialogDescription>
            Create a new staff account with specific role and permissions
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select User</CardTitle>
              <CardDescription>
                Choose an existing user to assign as staff member
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>User *</Label>
                <UserSelector
                  selectedUser={formData.selectedUser}
                  onUserSelect={handleUserSelect}
                  placeholder="Search and select a user..."
                />
              </div>
              
              {formData.selectedUser && (
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium text-sm mb-2">Selected User:</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p><strong>Name:</strong> {formData.selectedUser.fullName || 'No name'}</p>
                    <p><strong>Email:</strong> {formData.selectedUser.email}</p>
                    {formData.selectedUser.phone && (
                      <p><strong>Phone:</strong> {formData.selectedUser.phone}</p>
                    )}
                    {formData.selectedUser.businessName && (
                      <p><strong>Business:</strong> {formData.selectedUser.businessName}</p>
                    )}
                  </div>
                </div>
              )}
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
                          handlePermissionChange(permission as keyof StaffFormData['permissions'], !!checked)
                        }
                      />
                      <Label htmlFor={permission} className="text-sm">
                        {permission.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Permissions Summary */}
              <div className="space-y-2">
                <Label>Active Permissions Summary:</Label>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(formData.permissions)
                    .filter(([_, enabled]) => enabled)
                    .map(([permission]) => (
                      <Badge key={permission} variant="secondary" className="text-xs">
                        {permission.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-3 justify-end">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Staff Member'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};