import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Plus, Shield, Users, Settings } from 'lucide-react';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';

export const StaffManagement = () => {
  const { assignments, loading } = useStaffAssignments();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const activeAssignments = assignments.filter(a => a.is_active);
  const supportStaff = activeAssignments.filter(a => a.role === 'support');
  const businessDevStaff = activeAssignments.filter(a => a.role === 'business_dev');

  const getRoleBadgeColor = (role: string) => {
    return role === 'support' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Staff Management</h2>
          <p className="text-muted-foreground">Manage staff roles and permissions</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Staff Member
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAssignments.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Support Staff</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supportStaff.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Business Dev</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{businessDevStaff.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Staff List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Active Staff Members</h3>
        
        {loading ? (
          <div className="text-center py-8">Loading staff assignments...</div>
        ) : activeAssignments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground mb-4">No staff members assigned yet</p>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Staff Member
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {activeAssignments.map((assignment) => (
              <Card key={assignment.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {assignment.user_profile?.full_name?.charAt(0) || 'S'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {assignment.user_profile?.full_name || 'Unknown User'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {assignment.user_profile?.email}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge className={getRoleBadgeColor(assignment.role)}>
                        {assignment.role === 'support' ? 'Support Staff' : 'Business Developer'}
                      </Badge>
                      
                      <div className="text-sm text-muted-foreground">
                        {Object.entries(assignment.permissions)
                          .filter(([_, value]) => value)
                          .length} permissions
                      </div>
                    </div>
                  </div>
                  
                  {/* Permissions */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {Object.entries(assignment.permissions)
                      .filter(([_, value]) => value)
                      .map(([permission]) => (
                        <Badge key={permission} variant="secondary" className="text-xs">
                          {permission.replace('_', ' ')}
                        </Badge>
                      ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};