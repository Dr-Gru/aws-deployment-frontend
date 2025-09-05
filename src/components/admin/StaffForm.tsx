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
import { supabase } from '@/integrations/supabase/client';
import { Plus, Users, Shield, Settings } from 'lucide-react';

interface StaffFormData {
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'support' | 'business_dev';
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
    name: '',
    email: '',
    phone: '',
    role: 'support',
    permissions: defaultPermissions,
  });
  const { toast } = useToast();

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
      // Create staff assignment with simulated user ID
      const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const { error: assignmentError } = await supabase
        .from('staff_assignments')
        .insert({
          user_id: userId,
          role: formData.role,
          permissions: formData.permissions,
          is_active: true,
          assigned_by: 'current_admin_id', // This would be auth.uid() in real implementation
        });

      if (assignmentError) {
        console.error('Error creating staff assignment:', assignmentError);
        throw new Error('Failed to create staff assignment');
      }

      toast({
        title: "Success",
        description: "Staff member added successfully",
      });

      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        role: 'support',
        permissions: defaultPermissions,
      });

      setOpen(false);
      onSuccess?.();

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
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email address"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter phone number"
                />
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
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Administrator
                      </div>
                    </SelectItem>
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
                {formData.role === 'admin' && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">
                      <strong>Administrator:</strong> Full access to all system features including user management, settings, and analytics.
                    </p>
                  </div>
                )}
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