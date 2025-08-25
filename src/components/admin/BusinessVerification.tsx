import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useBusinessVerificationStats } from '@/hooks/useBusinessVerificationStats';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { OnboardingStatusBadge } from '@/components/ui/onboarding-status-badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Eye, 
  UserCheck, 
  UserX, 
  Search, 
  Filter, 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  XCircle,
  FileText,
  Mail,
  Phone,
  MapPin,
  Building
} from 'lucide-react';
import { toast } from 'sonner';

interface BusinessProfile {
  id: string;
  email: string;
  full_name: string | null;
  business_name: string | null;
  business_description: string | null;
  business_address: string | null;
  business_phone: string | null;
  phone: string | null;
  role: string;
  is_verified: boolean;
  onboarding_status: string;
  created_at: string;
  updated_at: string;
}

interface VerificationAction {
  id: string;
  business_id: string;
  action_type: 'approved' | 'rejected' | 'revision_requested';
  reason: string;
  admin_notes: string | null;
  created_at: string;
  admin_id: string;
}

const BusinessVerification = () => {
  const [businesses, setBusinesses] = useState<BusinessProfile[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<BusinessProfile[]>([]);
  const [verificationActions, setVerificationActions] = useState<VerificationAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  
  // Dialog states
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessProfile | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  
  // Action states
  const [actionType, setActionType] = useState<'approved' | 'rejected' | 'revision_requested'>('approved');
  const [reason, setReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Onboarding data
  const { requirements, submissions, fetchRequirements, fetchSubmissions } = useOnboarding();
  
  // Business verification stats
  const { stats: verificationStats, loading: statsLoading, refetch: refetchStats } = useBusinessVerificationStats();

  useEffect(() => {
    fetchBusinesses();
    fetchVerificationActions();
  }, []);

  useEffect(() => {
    filterBusinesses();
  }, [businesses, searchTerm, statusFilter, roleFilter]);

  const fetchBusinesses = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('role', ['vendor', 'retailer', 'manufacturer'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBusinesses(data || []);
    } catch (error) {
      console.error('Error fetching businesses:', error);
      toast.error('Failed to fetch business accounts');
    } finally {
      setLoading(false);
    }
  };

  const fetchVerificationActions = async () => {
    try {
      // This would be a separate table for verification actions
      // For now, we'll use a placeholder until we create the table
      setVerificationActions([]);
    } catch (error) {
      console.error('Error fetching verification actions:', error);
    }
  };

  const filterBusinesses = () => {
    let filtered = businesses;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(business =>
        business.business_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        business.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        business.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter - CLEAR logic for different onboarding states
    if (statusFilter === 'pending') {
      // Show users who need review: pending, submitted, revision_requested, rejected
      filtered = filtered.filter(business => 
        business.onboarding_status === 'pending' || 
        business.onboarding_status === 'submitted' ||
        business.onboarding_status === 'revision_requested' ||
        business.onboarding_status === 'rejected'
      );
    } else if (statusFilter === 'verified') {
      // Show only fully approved and verified users
      filtered = filtered.filter(business => 
        business.onboarding_status === 'approved' && business.is_verified
      );
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(business => business.role === roleFilter);
    }

    setFilteredBusinesses(filtered);
  };

  const handleVerificationAction = async () => {
    if (!selectedBusiness || !reason.trim()) {
      toast.error('Please provide a reason for this action');
      return;
    }

    // Process verification action

    setSubmitting(true);
    try {
      // Use the proper RPC function to update onboarding status
      const { error: updateError } = await supabase.rpc('update_user_onboarding_status', {
        target_user_id: selectedBusiness.id,
        new_status: actionType,
        admin_notes: adminNotes,
        rejection_reason: actionType === 'rejected' ? reason : null
      });

      if (updateError) {
        console.error('Error calling update_user_onboarding_status RPC:', updateError);
        throw updateError;
      }

      // Also update is_verified for backward compatibility
      if (actionType === 'approved') {
        const { error: verificationError } = await supabase
          .from('profiles')
          .update({ 
            is_verified: true,
            updated_at: new Date().toISOString()
          })
          .eq('id', selectedBusiness.id);

        if (verificationError) {
          console.error('Error updating is_verified:', verificationError);
        }
      }

      // Send status notification email to the user
      try {
        const statusEmailResponse = await supabase.functions.invoke('send-onboarding-status-email', {
          body: {
            user_id: selectedBusiness.id,
            user_email: selectedBusiness.email,
            user_name: selectedBusiness.full_name,
            user_role: selectedBusiness.role,
            business_name: selectedBusiness.business_name,
            status: actionType,
            rejection_reason: actionType === 'rejected' ? reason : actionType === 'revision_requested' ? reason : undefined,
            admin_notes: adminNotes
          }
        });

        if (statusEmailResponse.error) {
          console.error('❌ Failed to send status email:', statusEmailResponse.error);
          toast.error('Status updated but failed to send notification email');
        } else {
          console.log('✅ Status notification email sent successfully');
        }
      } catch (emailError) {
        console.error('❌ Error sending status email:', emailError);
        toast.error('Status updated but failed to send notification email');
      }

      toast.success(
        actionType === 'approved' 
          ? 'Business approved and onboarding completed successfully' 
          : actionType === 'rejected' 
            ? 'Business verification rejected' 
            : 'Revision requested from business'
      );
      
      setReviewDialogOpen(false);
      setSelectedBusiness(null);
      setReason('');
      setAdminNotes('');
      
      // Refresh the businesses list to reflect changes
      await fetchBusinesses();
      await refetchStats();
      
    } catch (error) {
      console.error('Error updating verification status:', error);
      toast.error('Failed to update verification status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewBusiness = async (business: BusinessProfile) => {
    setSelectedBusiness(business);
    
    // Fetch onboarding requirements and submissions for this business
    await fetchRequirements(business.role as any);
    await fetchSubmissions(business.id);
    
    setReviewDialogOpen(true);
  };

  const handleViewHistory = (business: BusinessProfile) => {
    setSelectedBusiness(business);
    setHistoryDialogOpen(true);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'vendor': return 'default';
      case 'retailer': return 'secondary';
      case 'manufacturer': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusColor = (isVerified: boolean) => {
    return isVerified ? 'default' : 'destructive';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center">Loading business verifications...</div>
        </CardContent>
      </Card>
    );
  }


  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Business Verification</h2>
        <p className="text-muted-foreground">Review and manage business account verifications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {statsLoading ? '...' : verificationStats.pendingVerification}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Verified Businesses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statsLoading ? '...' : verificationStats.verifiedBusinesses}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '...' : verificationStats.totalApplications}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '...' : `${verificationStats.approvalRate}%`}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search">Search Businesses</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by business name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status-filter">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="status-filter" className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="role-filter">Business Type</Label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger id="role-filter" className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="retailer">Retailer</SelectItem>
                  <SelectItem value="manufacturer">Manufacturer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Applications Table */}
      <Card>
        <CardHeader>
          <CardTitle>Business Applications ({filteredBusinesses.length})</CardTitle>
          <CardDescription>Review and manage business verification requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Business</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBusinesses.map((business) => (
                  <TableRow key={business.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{business.business_name || 'No business name'}</div>
                        <div className="text-sm text-muted-foreground">{business.full_name || business.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getRoleColor(business.role)} className="capitalize">
                        {business.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <OnboardingStatusBadge 
                        status={business.onboarding_status} 
                        size="sm"
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(business.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{business.email}</div>
                        {business.business_phone && (
                          <div className="text-muted-foreground">{business.business_phone}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleReviewBusiness(business)}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          Review
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleViewHistory(business)}
                        >
                          <MessageSquare className="h-3 w-3 mr-1" />
                          History
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Business Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-4xl w-[95vw] h-[90vh] max-h-[800px] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
            <DialogTitle>Review Business Application</DialogTitle>
            <DialogDescription>
              Review the business details and make a verification decision
            </DialogDescription>
          </DialogHeader>
          
          {selectedBusiness && (
            <>
              {/* Scrollable Content Area */}
              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  <div className="px-6 py-6 space-y-6">
                    {/* Business Information */}
                    <div className="grid gap-6 lg:grid-cols-2">
                      <Card>
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg">Business Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="flex items-center space-x-3">
                            <Building className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-base truncate">
                                {selectedBusiness.business_name || 'No business name'}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground capitalize">
                                  {selectedBusiness.role.charAt(0).toUpperCase() + selectedBusiness.role.slice(1)}
                                </span>
                                <OnboardingStatusBadge 
                                  status={selectedBusiness.onboarding_status} 
                                  size="sm"
                                />
                              </div>
                            </div>
                          </div>
                          
                          {selectedBusiness.business_description && (
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Description</Label>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {selectedBusiness.business_description}
                              </p>
                            </div>
                          )}
                          
                          {selectedBusiness.business_address && (
                            <div className="flex items-start space-x-3">
                              <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1 space-y-1">
                                <Label className="text-sm font-medium">Address</Label>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                  {selectedBusiness.business_address}
                                </p>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg">Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="flex items-center space-x-3">
                            <Mail className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                            <div className="min-w-0 flex-1 space-y-1">
                              <Label className="text-sm font-medium">Email</Label>
                              <p className="text-sm text-muted-foreground truncate">
                                {selectedBusiness.email}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <Phone className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                            <div className="min-w-0 flex-1 space-y-1">
                              <Label className="text-sm font-medium">Business Phone</Label>
                              <p className="text-sm text-muted-foreground">
                                {selectedBusiness.business_phone || 'Not provided'}
                              </p>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-sm font-medium">Contact Person</Label>
                            <p className="text-sm text-muted-foreground">
                              {selectedBusiness.full_name || 'Not provided'}
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-sm font-medium">Personal Phone</Label>
                            <p className="text-sm text-muted-foreground">
                              {selectedBusiness.phone || 'Not provided'}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Onboarding Submissions */}
                    {requirements.length > 0 && (
                      <Card>
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg">Onboarding Submission Details</CardTitle>
                          <CardDescription>
                            Review all submitted onboarding information and uploaded documents
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-6">
                            {requirements.map((requirement) => {
                              const submission = submissions.find(s => s.requirement_id === requirement.id);
                              
                              return (
                                <div key={requirement.id} className="border rounded-lg p-4">
                                  <div className="flex items-start justify-between mb-3">
                                    <div className="space-y-1">
                                      <Label className="text-sm font-medium flex items-center gap-2">
                                        {requirement.label}
                                        {requirement.is_mandatory && (
                                          <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                                            Required
                                          </span>
                                        )}
                                      </Label>
                                      {requirement.description && (
                                        <p className="text-xs text-muted-foreground">
                                          {requirement.description}
                                        </p>
                                      )}
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                      {requirement.field_type}
                                    </Badge>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    {submission ? (
                                      <>
                                        {requirement.field_type === 'file' ? (
                                          submission.file_url ? (
                                            <div className="space-y-2">
                                              <p className="text-sm font-medium text-green-700">✓ File uploaded</p>
                                              <Button 
                                                variant="outline" 
                                                size="sm"
                                                onClick={() => window.open(submission.file_url!, '_blank')}
                                                className="h-8"
                                              >
                                                <FileText className="h-3 w-3 mr-1" />
                                                View Document
                                              </Button>
                                            </div>
                                          ) : (
                                            <p className="text-sm text-amber-600">⚠ File submission incomplete</p>
                                          )
                                        ) : (
                                          <div className="bg-muted/50 rounded-md p-3">
                                            <p className="text-sm text-foreground">
                                              {submission.value || 'No value provided'}
                                            </p>
                                          </div>
                                        )}
                                      </>
                                    ) : (
                                      <div className="bg-red-50 border border-red-200 rounded-md p-3">
                                        <p className="text-sm text-red-600">
                                          {requirement.is_mandatory ? '❌ Required field not submitted' : '⚪ Not provided (optional)'}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Verification Action */}
                    <Card>
                      <CardHeader className="pb-4">
                        <CardTitle>Verification Decision</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="action-type">Action</Label>
                          <Select value={actionType} onValueChange={(value) => setActionType(value as typeof actionType)}>
                            <SelectTrigger id="action-type" className="h-11">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="approved">✅ Approve Verification</SelectItem>
                              <SelectItem value="rejected">❌ Reject Application</SelectItem>
                              <SelectItem value="revision_requested">📝 Request More Information</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="reason">Reason *</Label>
                          <Textarea
                            id="reason"
                            placeholder={
                              actionType === 'approved' 
                                ? 'Business meets all verification requirements...'
                                : actionType === 'rejected'
                                  ? 'Please provide specific reasons for rejection...'
                                  : 'Please specify what additional information is needed...'
                            }
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={4}
                            className="resize-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="admin-notes">Internal Notes (Optional)</Label>
                          <Textarea
                            id="admin-notes"
                            placeholder="Internal notes for admin reference..."
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            rows={3}
                            className="resize-none"
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Extra padding at bottom to ensure content doesn't get hidden behind sticky buttons */}
                    <div className="h-4"></div>
                  </div>
                </ScrollArea>
              </div>

              {/* Sticky Action Buttons */}
              <div className="border-t bg-background px-6 py-4 flex-shrink-0">
                <div className="flex flex-col sm:flex-row justify-end gap-3 sm:space-x-3 sm:gap-0">
                  <Button 
                    variant="outline" 
                    onClick={() => setReviewDialogOpen(false)}
                    className="min-w-[100px] order-2 sm:order-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleVerificationAction}
                    disabled={submitting || !reason.trim()}
                    className="min-w-[140px] order-1 sm:order-2"
                  >
                    {submitting ? 'Processing...' : 'Submit Decision'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Verification History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-2xl w-[90vw] h-[80vh] max-h-[600px] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
            <DialogTitle>Verification History</DialogTitle>
            <DialogDescription>
              Complete verification history for {selectedBusiness?.business_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="px-6 py-6">
                <div className="text-center text-muted-foreground py-12">
                  <FileText className="h-16 w-16 mx-auto mb-6 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No History Available</h3>
                  <p className="text-sm max-w-md mx-auto leading-relaxed">
                    Verification history tracking will be available once the verification_actions table is created.
                  </p>
                </div>
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BusinessVerification;