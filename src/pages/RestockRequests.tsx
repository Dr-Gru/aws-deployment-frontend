import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Search, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye,
  Filter,
  RefreshCw
} from 'lucide-react';
import { useRestockRequests } from '@/hooks/useRestockRequests';
import { useAuth } from '@/contexts/AuthContext';

const RestockRequests = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [approvalQuantity, setApprovalQuantity] = useState<number>(0);
  const [adminNotes, setAdminNotes] = useState('');
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);

  const { 
    requests, 
    loading, 
    updateRestockRequestStatus, 
    fetchRestockRequests,
    getRequestStats 
  } = useRestockRequests();
  
  const { userProfile } = useAuth();
  const isManufacturer = userProfile?.role === 'manufacturer';
  const isRetailer = userProfile?.role === 'retailer';

  const stats = getRequestStats();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="text-yellow-600">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-800">
            <CheckCircle className="mr-1 h-3 w-3" />
            Approved
          </Badge>
        );
      case 'fulfilled':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="mr-1 h-3 w-3" />
            Fulfilled
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.retailer?.business_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.manufacturer?.business_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleApproval = async (requestId: string, approved: boolean) => {
    if (approved) {
      await updateRestockRequestStatus(
        requestId, 
        'approved', 
        approvalQuantity || selectedRequest?.requested_quantity,
        adminNotes
      );
    } else {
      await updateRestockRequestStatus(requestId, 'rejected', undefined, adminNotes);
    }
    
    setApprovalDialogOpen(false);
    setApprovalQuantity(0);
    setAdminNotes('');
    setSelectedRequest(null);
  };

  const handleFulfillment = async (requestId: string) => {
    await updateRestockRequestStatus(requestId, 'fulfilled');
  };

  const openApprovalDialog = (request: any) => {
    setSelectedRequest(request);
    setApprovalQuantity(request.requested_quantity);
    setApprovalDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Restock Requests</h1>
          <p className="text-muted-foreground">
            {isManufacturer ? 'Manage retailer restock requests' : 'Track your restock requests'}
          </p>
        </div>
        <Button variant="outline" onClick={fetchRestockRequests}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.approved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fulfilled</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.fulfilled}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="fulfilled">Fulfilled</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isManufacturer ? 'Incoming Requests' : 'Your Requests'}
          </CardTitle>
          <CardDescription>
            {filteredRequests.length} request(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  {isManufacturer ? <TableHead>Retailer</TableHead> : <TableHead>Manufacturer</TableHead>}
                  <TableHead>Quantity</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading requests...
                    </TableCell>
                  </TableRow>
                ) : filteredRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No requests found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {request.product?.image_url && (
                            <img 
                              src={request.product.image_url}
                              alt={request.product.name}
                              className="w-10 h-10 object-cover rounded"
                            />
                          )}
                          <div>
                            <p className="font-medium">{request.product?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              ${request.unit_price?.toFixed(2)} / unit
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {isManufacturer ? 
                          request.retailer?.business_name || request.retailer?.email :
                          request.manufacturer?.business_name || request.manufacturer?.email
                        }
                      </TableCell>
                      <TableCell>
                        {request.approved_quantity || request.requested_quantity} units
                        {request.approved_quantity && request.approved_quantity !== request.requested_quantity && (
                          <div className="text-xs text-muted-foreground">
                            (requested: {request.requested_quantity})
                          </div>
                        )}
                      </TableCell>
                      <TableCell>${request.total_amount?.toFixed(2) || '0.00'}</TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        {new Date(request.requested_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {isManufacturer && request.status === 'pending' && (
                            <Button 
                              size="sm" 
                              onClick={() => openApprovalDialog(request)}
                            >
                              Review
                            </Button>
                          )}
                          {isManufacturer && request.status === 'approved' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleFulfillment(request.id)}
                            >
                              Mark Fulfilled
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Restock Request</DialogTitle>
            <DialogDescription>
              Review and approve or reject this restock request
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium">{selectedRequest.product?.name}</h4>
                <p className="text-sm text-muted-foreground">
                  Requested by: {selectedRequest.retailer?.business_name || selectedRequest.retailer?.email}
                </p>
                <p className="text-sm text-muted-foreground">
                  Original quantity: {selectedRequest.requested_quantity} units
                </p>
                {selectedRequest.request_notes && (
                  <p className="text-sm mt-2">
                    <strong>Notes:</strong> {selectedRequest.request_notes}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="approval-quantity">Approved Quantity</Label>
                <Input
                  id="approval-quantity"
                  type="number"
                  min="0"
                  max={selectedRequest.requested_quantity}
                  value={approvalQuantity}
                  onChange={(e) => setApprovalQuantity(parseInt(e.target.value) || 0)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-notes">Admin Notes (Optional)</Label>
                <Textarea
                  id="admin-notes"
                  placeholder="Any notes for the retailer..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  variant="destructive" 
                  onClick={() => handleApproval(selectedRequest.id, false)}
                  className="flex-1"
                >
                  Reject
                </Button>
                <Button 
                  onClick={() => handleApproval(selectedRequest.id, true)}
                  className="flex-1"
                  disabled={approvalQuantity <= 0}
                >
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RestockRequests;