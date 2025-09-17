import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';
import { StaffAssignment } from '@/services/staffAssignmentsService';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface DeleteStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffAssignment: StaffAssignment | null;
  onSuccess?: () => void;
}

export const DeleteStaffDialog = ({ open, onOpenChange, staffAssignment, onSuccess }: DeleteStaffDialogProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();
  const { deleteStaffAssignment } = useStaffAssignments();

  const handleDelete = async () => {
    if (!staffAssignment) return;

    setIsDeleting(true);

    try {
      const success = await deleteStaffAssignment(staffAssignment.id);

      if (success) {
        onOpenChange(false);
        onSuccess?.();
      }
    } catch (error) {
      console.error('Error deleting staff member:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete staff member",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!staffAssignment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete Staff Member
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to remove this staff member? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Staff Member Info */}
          <div className="p-4 bg-muted rounded-lg">
            <div className="space-y-1">
              <p className="font-medium">
                {staffAssignment.user?.fullName || 'Unknown User'}
              </p>
              <p className="text-sm text-muted-foreground">
                {staffAssignment.user?.email}
              </p>
              <p className="text-sm text-muted-foreground">
                Role: {staffAssignment.role === 'support' ? 'Support Staff' : 'Business Development'}
              </p>
            </div>
          </div>

          {/* Warning */}
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">
              <strong>Warning:</strong> This will remove all staff permissions and access for this user.
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Staff Member
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
