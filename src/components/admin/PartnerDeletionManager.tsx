import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, Search, Trash2, UserX, Package, ShoppingCart, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { format } from 'date-fns';

interface Partner {
  id: string;
  email: string;
  full_name: string;
  business_name: string;
  role: string;
  is_suspended: boolean;
  created_at: string;
  products_count?: number;
  services_count?: number;
  orders_count?: number;
}

interface DeletionRequest {
  id: string;
  partner_id: string;
  requested_by: string;
  deletion_type: string;
  reason: string;
  status: string;
  created_at: string;
  partner?: any; // Make this flexible to handle Supabase responses
}

const PartnerDeletionManager = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [deletionRequests, setDeletionRequests] = useState<DeletionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [deletionType, setDeletionType] = useState<'soft' | 'hard'>('soft');
  const [deletionReason, setDeletionReason] = useState('');
  const [impactAssessment, setImpactAssessment] = useState<any>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { toast } = useToast();
  const { logAdminAction } = useAuditLogs();

  useEffect(() => {
    fetchPartners();
    fetchDeletionRequests();
  }, []);

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('role', ['vendor', 'retailer', 'manufacturer'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch counts for each partner
      const partnersWithCounts = await Promise.all(
        (data || []).map(async (partner) => {
          const [productsCount, servicesCount, ordersCount] = await Promise.all([
            supabase
              .from('products')
              .select('id', { count: 'exact' })
              .or(`retailer_id.eq.${partner.id},vendor_id.eq.${partner.id}`)
              .eq('is_active', true),
            supabase
              .from('services')
              .select('id', { count: 'exact' })
              .eq('vendor_id', partner.id)
              .eq('is_active', true),
            supabase
              .from('orders')
              .select('id', { count: 'exact' })
              .or(`user_id.eq.${partner.id},retailer_id.eq.${partner.id}`)
          ]);

          return {
            ...partner,
            products_count: productsCount.count || 0,
            services_count: servicesCount.count || 0,
            orders_count: ordersCount.count || 0,
          };
        })
      );

      setPartners(partnersWithCounts);
    } catch (error) {
      console.error('Error fetching partners:', error);
      toast({
        title: "Error",
        description: "Failed to fetch partners",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDeletionRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('partner_deletion_requests')
        .select(`
          *,
          partner:profiles(email, full_name, business_name, role)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDeletionRequests(data || []);
    } catch (error) {
      console.error('Error fetching deletion requests:', error);
    }
  };

  const assessDeletionImpact = async (partner: Partner) => {
    const impact = {
      partner_info: {
        id: partner.id,
        email: partner.email,
        business_name: partner.business_name,
        role: partner.role,
      },
      affected_resources: {
        products: partner.products_count || 0,
        services: partner.services_count || 0,
        orders: partner.orders_count || 0,
      },
      warnings: [],
      recommendations: [],
    };

    // Add warnings based on impact
    if (partner.products_count && partner.products_count > 0) {
      impact.warnings.push(`${partner.products_count} products will be affected`);
    }
    if (partner.services_count && partner.services_count > 0) {
      impact.warnings.push(`${partner.services_count} services will be affected`);
    }
    if (partner.orders_count && partner.orders_count > 0) {
      impact.warnings.push(`${partner.orders_count} orders are associated with this partner`);
    }

    // Add recommendations
    if (deletionType === 'hard') {
      impact.recommendations.push('Consider soft deletion to preserve historical data');
      impact.recommendations.push('Ensure all financial obligations are settled');
    } else {
      impact.recommendations.push('Products and services will be hidden but data preserved');
      impact.recommendations.push('Partner can be reinstated if needed');
    }

    setImpactAssessment(impact);
  };

  const createDeletionRequest = async () => {
    if (!selectedPartner || !deletionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a deletion reason",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('partner_deletion_requests')
        .insert({
          partner_id: selectedPartner.id,
          requested_by: user.id,
          deletion_type: deletionType,
          reason: deletionReason,
          impact_assessment: impactAssessment,
          status: 'pending',
        });

      if (error) throw error;

      await logAdminAction(
        'PARTNER_DELETION_REQUEST',
        'business_operations',
        `Created ${deletionType} deletion request for partner: ${selectedPartner.business_name}`,
        {
          targetUserId: selectedPartner.id,
          targetResourceType: 'partner',
          targetResourceId: selectedPartner.id,
          severityLevel: 'warning',
          metadata: {
            deletion_type: deletionType,
            reason: deletionReason,
            impact_assessment: impactAssessment,
          },
        }
      );

      toast({
        title: "Success",
        description: "Deletion request created successfully",
      });

      setShowConfirmDialog(false);
      setSelectedPartner(null);
      setDeletionReason('');
      setImpactAssessment(null);
      await fetchDeletionRequests();
    } catch (error) {
      console.error('Error creating deletion request:', error);
      toast({
        title: "Error",
        description: "Failed to create deletion request",
        variant: "destructive",
      });
    }
  };

  const executeDeletion = async (request: DeletionRequest) => {
    try {
      const { error } = await supabase.rpc('delete_partner', {
        p_partner_id: request.partner_id,
        p_deletion_type: request.deletion_type,
        p_reason: request.reason,
      });

      if (error) throw error;

      // Update request status
      await supabase
        .from('partner_deletion_requests')
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', request.id);

      toast({
        title: "Success",
        description: `Partner ${request.deletion_type} deletion completed successfully`,
      });

      await fetchPartners();
      await fetchDeletionRequests();
    } catch (error) {
      console.error('Error executing deletion:', error);
      toast({
        title: "Error",
        description: "Failed to execute partner deletion",
        variant: "destructive",
      });
    }
  };

  const filteredPartners = partners.filter(partner => {
    if (!searchTerm) return true;
    return (
      partner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.business_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Partner Deletion Manager</h2>
          <p className="text-muted-foreground">
            Manage partner deletions with comprehensive impact assessment and audit trail
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partners</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{partners.filter(p => !p.is_suspended).length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspended Partners</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{partners.filter(p => p.is_suspended).length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Deletions</CardTitle>
            <Trash2 className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{deletionRequests.filter(r => r.status === 'pending').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Deletions</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deletionRequests.filter(r => r.status === 'completed').length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Partner List */}
      <Card>
        <CardHeader>
          <CardTitle>Partners</CardTitle>
          <CardDescription>Select a partner to initiate deletion process</CardDescription>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search partners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Partner</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Resources</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPartners.map((partner) => (
                <TableRow key={partner.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{partner.business_name || partner.full_name}</div>
                      <div className="text-sm text-muted-foreground">{partner.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{partner.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={partner.is_suspended ? 'destructive' : 'default'}>
                      {partner.is_suspended ? 'Suspended' : 'Active'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 text-sm">
                      <span className="flex items-center gap-1">
                        <Package className="h-3 w-3" />
                        {partner.products_count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {partner.services_count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <ShoppingCart className="h-3 w-3" />
                        {partner.orders_count || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setSelectedPartner(partner);
                        assessDeletionImpact(partner);
                        setShowConfirmDialog(true);
                      }}
                      disabled={partner.is_suspended}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Deletion Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Deletion Requests</CardTitle>
          <CardDescription>Review and execute pending deletion requests</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Partner</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deletionRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{request.partner?.business_name || request.partner?.full_name}</div>
                      <div className="text-sm text-muted-foreground">{request.partner?.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={request.deletion_type === 'hard' ? 'destructive' : 'secondary'}>
                      {request.deletion_type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={request.status === 'completed' ? 'default' : 'secondary'}>
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{format(new Date(request.created_at), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    {request.status === 'pending' && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => executeDeletion(request)}
                      >
                        Execute
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Deletion Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Partner Deletion
            </DialogTitle>
            <DialogDescription>
              This action will permanently affect the partner's account and associated data.
            </DialogDescription>
          </DialogHeader>
          
          {selectedPartner && impactAssessment && (
            <div className="space-y-4">
              {/* Partner Info */}
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Partner Information</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><strong>Business:</strong> {selectedPartner.business_name}</div>
                  <div><strong>Email:</strong> {selectedPartner.email}</div>
                  <div><strong>Role:</strong> {selectedPartner.role}</div>
                  <div><strong>Status:</strong> {selectedPartner.is_suspended ? 'Suspended' : 'Active'}</div>
                </div>
              </div>

              {/* Impact Assessment */}
              <div className="bg-destructive/10 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-destructive">Impact Assessment</h3>
                <div className="space-y-2">
                  {impactAssessment.warnings.map((warning: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                      {warning}
                    </div>
                  ))}
                </div>
              </div>

              {/* Deletion Type */}
              <div>
                <label className="text-sm font-medium">Deletion Type</label>
                <Select value={deletionType} onValueChange={(value: 'soft' | 'hard') => setDeletionType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="soft">Soft Delete (Suspend & Hide)</SelectItem>
                    <SelectItem value="hard">Hard Delete (Permanent Removal)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Reason */}
              <div>
                <label className="text-sm font-medium">Deletion Reason *</label>
                <Textarea
                  value={deletionReason}
                  onChange={(e) => setDeletionReason(e.target.value)}
                  placeholder="Provide a detailed reason for this deletion..."
                  className="mt-1"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={createDeletionRequest}>
              Create Deletion Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PartnerDeletionManager;