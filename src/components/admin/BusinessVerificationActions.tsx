import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdminApproval } from '@/hooks/useAdminApproval';

interface BusinessVerificationActionsProps {
  partner: {
    id: string;
    full_name?: string;
    business_name?: string;
    email: string;
    role: string;
    onboarding_status: string;
    business_phone?: string;
    created_at: string;
  };
  onUpdate: () => void;
}

export const BusinessVerificationActions: React.FC<BusinessVerificationActionsProps> = ({
  partner,
  onUpdate
}) => {
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);
  const { approvePartner, rejectPartner } = useAdminApproval();

  const handleApprove = async () => {
    setLoading(true);
    try {
      const success = await approvePartner(partner.id, notes);
      if (success) {
        setNotes('');
        onUpdate();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      return;
    }

    setLoading(true);
    try {
      const success = await rejectPartner(partner.id, rejectionReason, notes);
      if (success) {
        setNotes('');
        setRejectionReason('');
        onUpdate();
      }
    } finally {
      setLoading(false);
    }
  };

  if (partner.onboarding_status !== 'pending') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Partner Status
            <Badge variant={partner.onboarding_status === 'approved' ? 'default' : 'destructive'}>
              {partner.onboarding_status}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This partner has already been {partner.onboarding_status}.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Partner Application</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Name:</strong> {partner.full_name || 'N/A'}
          </div>
          <div>
            <strong>Business:</strong> {partner.business_name || 'N/A'}
          </div>
          <div>
            <strong>Email:</strong> {partner.email}
          </div>
          <div>
            <strong>Phone:</strong> {partner.business_phone || 'N/A'}
          </div>
          <div>
            <strong>Role:</strong> {partner.role}
          </div>
          <div>
            <strong>Applied:</strong> {new Date(partner.created_at).toLocaleDateString()}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Admin Notes (Optional)</label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes about this approval/rejection..."
            className="mt-1"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Rejection Reason (Required for rejection)</label>
          <Textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Explain why this application is being rejected..."
            className="mt-1"
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleApprove}
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Processing...' : 'Approve Partner'}
          </Button>
          
          <Button
            onClick={handleReject}
            disabled={loading || !rejectionReason.trim()}
            variant="destructive"
            className="flex-1"
          >
            {loading ? 'Processing...' : 'Reject Application'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};