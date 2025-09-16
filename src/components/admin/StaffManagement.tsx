import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Shield, Users, Settings, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';
import { StaffForm } from '@/components/admin/StaffForm';
import { EditStaffModal } from '@/components/admin/EditStaffModal';
import { DeleteStaffDialog } from '@/components/admin/DeleteStaffDialog';
import { StaffAssignment } from '@/services/staffAssignmentsService';

export const StaffManagement = () => {
  const { staffAssignments, loading, fetchStaffAssignments } = useStaffAssignments();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffAssignment | null>(null);

  const activeAssignments = staffAssignments.filter(a => a.isActive);
  const supportStaff = activeAssignments.filter(a => a.role === 'support');
  const businessDevStaff = activeAssignments.filter(a => a.role === 'business_dev');

  const getRoleBadgeColor = (role: string) => {
    return role === 'support' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
  };

  const handleEditStaff = (staff: StaffAssignment) => {
    setSelectedStaff(staff);
    setEditModalOpen(true);
  };

  const handleDeleteStaff = (staff: StaffAssignment) => {
    setSelectedStaff(staff);
    setDeleteDialogOpen(true);
  };

  const handleModalClose = () => {
    setEditModalOpen(false);
    setDeleteDialogOpen(false);
    setSelectedStaff(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Staff Management</h2>
          <p className="text-muted-foreground">Manage staff roles and permissions</p>
        </div>
        <StaffForm onSuccess={() => fetchStaffAssignments()} />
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
              <StaffForm onSuccess={() => fetchStaffAssignments()} />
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
                          {assignment.user?.fullName?.charAt(0) || 'S'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {assignment.user?.fullName || 'Unknown User'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {assignment.user?.email}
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

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditStaff(assignment)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDeleteStaff(assignment)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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

      {/* Modals */}
      <EditStaffModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        staffAssignment={selectedStaff}
        onSuccess={() => {
          handleModalClose();
          fetchStaffAssignments();
        }}
      />

      <DeleteStaffDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        staffAssignment={selectedStaff}
        onSuccess={() => {
          handleModalClose();
          fetchStaffAssignments();
        }}
      />
    </div>
  );
};