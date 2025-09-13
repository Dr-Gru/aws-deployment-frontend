import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { StaffCard } from "./StaffCard";
import { StaffForm } from "./StaffForm";
import { useStaff } from "@/hooks/useStaff";
import { Staff } from "@/services/servicesService";
import { useAuth } from "@/contexts/AuthContext";
import { Search, Plus, Users } from "lucide-react";

interface StaffListProps {
  showTitle?: boolean;
  vendorId?: string;
}

export const StaffList = ({ showTitle = true, vendorId }: StaffListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStaff, setFilteredStaff] = useState<Staff[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [showStaffDialog, setShowStaffDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState<string | null>(null);
  
  const { staff, loading, fetchStaff, deleteStaff } = useStaff();
  const { user } = useAuth();

  useEffect(() => {
    const targetVendorId = vendorId || user?.id;
    if (targetVendorId) {
      fetchStaff(targetVendorId);
    }
  }, [vendorId, user?.id, fetchStaff]);

  useEffect(() => {
    let filtered = [...staff];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(member =>
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.specialties?.some(specialty => 
          specialty.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Sort by name
    filtered.sort((a, b) => a.name.localeCompare(b.name));

    setFilteredStaff(filtered);
  }, [staff, searchTerm]);

  const handleAddStaff = () => {
    setSelectedStaff(null);
    setShowStaffDialog(true);
  };

  const handleEditStaff = (staff: Staff) => {
    setSelectedStaff(staff);
    setShowStaffDialog(true);
  };

  const handleDeleteStaff = (staffId: string) => {
    setStaffToDelete(staffId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (staffToDelete) {
      await deleteStaff(staffToDelete);
      setShowDeleteDialog(false);
      setStaffToDelete(null);
    }
  };

  const handleStaffSuccess = () => {
    setShowStaffDialog(false);
    setSelectedStaff(null);
    fetchStaff(vendorId || user?.id);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Staff Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {showTitle && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Staff Management</h2>
            <p className="text-muted-foreground">
              Manage your team members and their specialties
            </p>
          </div>
          <Button onClick={handleAddStaff}>
            <Plus className="h-4 w-4 mr-2" />
            Add Staff
          </Button>
        </div>
      )}

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Find Staff Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Search by name, bio, or specialties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Staff Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredStaff.length} staff member{filteredStaff.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <Users className="h-8 w-8 text-muted-foreground mx-auto" />
                  <p className="text-muted-foreground">
                    {staff.length === 0 
                      ? "No staff members added yet" 
                      : "No staff members match your search"
                    }
                  </p>
                  {staff.length === 0 && (
                    <Button onClick={handleAddStaff} className="mt-4">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Staff Member
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredStaff.map((member) => (
            <StaffCard
              key={member.id}
              staff={member}
              onEdit={handleEditStaff}
              onDelete={handleDeleteStaff}
            />
          ))
        )}
      </div>

      {/* Staff Form Dialog */}
      <Dialog open={showStaffDialog} onOpenChange={setShowStaffDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedStaff ? 'Edit Staff Member' : 'Add Staff Member'}
            </DialogTitle>
          </DialogHeader>
          <StaffForm
            staff={selectedStaff || undefined}
            onClose={() => setShowStaffDialog(false)}
            onSuccess={handleStaffSuccess}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Staff Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this staff member? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};