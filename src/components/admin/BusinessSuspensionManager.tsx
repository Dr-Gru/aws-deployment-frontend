import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Ban, CheckCircle, AlertTriangle } from 'lucide-react';

interface BusinessProfile {
  id: string;
  email: string;
  full_name: string;
  business_name: string;
  role: string;
  is_suspended: boolean;
  suspension_reason: string | null;
  suspended_at: string | null;
  suspended_by: string | null;
}

export const BusinessSuspensionManager = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suspensionReason, setSuspensionReason] = useState('');
  const queryClient = useQueryClient();

  const { data: businesses, isLoading } = useQuery({
    queryKey: ['business-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('role', ['vendor', 'retailer', 'manufacturer'])
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as BusinessProfile[];
    }
  });

  const suspendMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason: string }) => {
      const { error } = await supabase.rpc('suspend_business', {
        target_user_id: userId,
        suspension_reason: reason
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-profiles'] });
      toast.success('Business suspended successfully');
      setSuspensionReason('');
    },
    onError: (error) => {
      toast.error(`Failed to suspend business: ${error.message}`);
    }
  });

  const reinstateMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase.rpc('reinstate_business', {
        target_user_id: userId
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-profiles'] });
      toast.success('Business reinstated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to reinstate business: ${error.message}`);
    }
  });

  const filteredBusinesses = businesses?.filter(business =>
    business.business_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    business.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    business.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSuspend = (userId: string) => {
    if (!suspensionReason.trim()) {
      toast.error('Please provide a suspension reason');
      return;
    }
    suspendMutation.mutate({ userId, reason: suspensionReason });
  };

  const handleReinstate = (userId: string) => {
    reinstateMutation.mutate(userId);
  };

  if (isLoading) {
    return <div className="p-6">Loading businesses...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Business Suspension Management</h2>
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="Search businesses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="grid gap-4">
        {filteredBusinesses?.map((business) => (
          <Card key={business.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {business.business_name || business.full_name}
                    <Badge variant={business.is_suspended ? "destructive" : "secondary"}>
                      {business.role}
                    </Badge>
                    {business.is_suspended && (
                      <Badge variant="destructive" className="flex items-center gap-1">
                        <Ban className="w-3 h-3" />
                        Suspended
                      </Badge>
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{business.email}</p>
                </div>
                <div className="flex gap-2">
                  {business.is_suspended ? (
                    <Button
                      onClick={() => handleReinstate(business.id)}
                      disabled={reinstateMutation.isPending}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Reinstate
                    </Button>
                  ) : (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex items-center gap-2"
                        >
                          <Ban className="w-4 h-4" />
                          Suspend
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Suspend Business</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Business: {business.business_name || business.full_name}</Label>
                            <p className="text-sm text-muted-foreground">{business.email}</p>
                          </div>
                          <div>
                            <Label htmlFor="reason">Suspension Reason *</Label>
                            <Textarea
                              id="reason"
                              value={suspensionReason}
                              onChange={(e) => setSuspensionReason(e.target.value)}
                              placeholder="Provide a detailed reason for suspension..."
                              rows={3}
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <Button
                              onClick={() => handleSuspend(business.id)}
                              disabled={suspendMutation.isPending || !suspensionReason.trim()}
                              variant="destructive"
                            >
                              {suspendMutation.isPending ? 'Suspending...' : 'Suspend Business'}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </div>
            </CardHeader>
            {business.is_suspended && (
              <CardContent>
                <div className="bg-destructive/10 p-3 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-destructive">Suspension Reason:</p>
                      <p className="text-sm text-muted-foreground">{business.suspension_reason}</p>
                      {business.suspended_at && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Suspended on: {new Date(business.suspended_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {filteredBusinesses?.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No businesses found matching your search criteria.
        </div>
      )}
    </div>
  );
};