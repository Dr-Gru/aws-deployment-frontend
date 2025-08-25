import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useFlashSaleRequests } from '@/hooks/useFlashSaleRequests';
import { Clock, CheckCircle, XCircle, Edit, MessageSquare, Calendar, DollarSign } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export const FlashSaleRequestsManager = () => {
  const { requests, loading, respondToRequest, getPendingRequests } = useFlashSaleRequests();
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [responseType, setResponseType] = useState<'approved' | 'declined' | 'modified'>('approved');
  const [partnerNotes, setPartnerNotes] = useState('');
  const [showResponseDialog, setShowResponseDialog] = useState(false);

  const pendingRequests = getPendingRequests();

  const handleRespond = async () => {
    if (!selectedRequest) return;

    try {
      const success = await respondToRequest(
        selectedRequest.id,
        responseType,
        partnerNotes
      );

      if (success) {
        setShowResponseDialog(false);
        setSelectedRequest(null);
        setPartnerNotes('');
        toast({
          title: 'Success',
          description: `Request ${responseType} successfully`,
        });
      }
    } catch (error) {
      console.error('Error responding to request:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-warning';
      case 'approved': return 'bg-success';
      case 'declined': return 'bg-destructive';
      case 'modified': return 'bg-info';
      default: return 'bg-muted';
    }
  };

  const getDiscountDisplay = (type: string, value: number) => {
    return type === 'percentage' ? `${value}% OFF` : `$${value} OFF`;
  };

  if (loading) {
    return <div className="p-6">Loading flash sale requests...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Flash Sale Requests</h1>
          <p className="text-muted-foreground">Manage flash sale proposals from admin</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center p-4">
            <Clock className="h-8 w-8 text-warning mr-3" />
            <div>
              <p className="text-2xl font-bold">{pendingRequests.length}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <CheckCircle className="h-8 w-8 text-success mr-3" />
            <div>
              <p className="text-2xl font-bold">{requests.filter(r => r.status === 'approved').length}</p>
              <p className="text-xs text-muted-foreground">Approved</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <XCircle className="h-8 w-8 text-destructive mr-3" />
            <div>
              <p className="text-2xl font-bold">{requests.filter(r => r.status === 'declined').length}</p>
              <p className="text-xs text-muted-foreground">Declined</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <Edit className="h-8 w-8 text-info mr-3" />
            <div>
              <p className="text-2xl font-bold">{requests.filter(r => r.status === 'modified').length}</p>
              <p className="text-xs text-muted-foreground">Modified</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-medium mb-2">No Flash Sale Requests</h3>
              <p className="text-muted-foreground">You haven't received any flash sale requests yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {requests.map((request) => (
              <Card key={request.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{request.proposed_title}</CardTitle>
                      <CardDescription>From: {request.admin?.full_name}</CardDescription>
                    </div>
                    <Badge className={getStatusColor(request.status)}>
                      {request.status}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {request.proposed_description && (
                    <p className="text-sm text-muted-foreground">
                      {request.proposed_description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-2 text-muted-foreground" />
                      <span className="font-medium">
                        {getDiscountDisplay(request.proposed_discount_type, request.proposed_discount_value)}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                      <span>{new Date(request.proposed_start_date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {request.product && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium">Product: {request.product.name}</p>
                      <p className="text-sm text-muted-foreground">Price: ${request.product.price}</p>
                    </div>
                  )}

                  {request.service && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium">Service: {request.service.name}</p>
                      <p className="text-sm text-muted-foreground">Price: ${request.service.price}</p>
                    </div>
                  )}

                  {request.admin_notes && (
                    <div className="p-3 bg-info/10 rounded-lg">
                      <p className="text-sm font-medium text-info mb-1">Admin Notes:</p>
                      <p className="text-sm">{request.admin_notes}</p>
                    </div>
                  )}

                  {request.partner_notes && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium mb-1">Your Response:</p>
                      <p className="text-sm">{request.partner_notes}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted-foreground">
                      Received: {new Date(request.created_at).toLocaleDateString()}
                    </span>

                    {request.status === 'pending' && (
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(request);
                            setResponseType('approved');
                            setShowResponseDialog(true);
                          }}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedRequest(request);
                            setResponseType('declined');
                            setShowResponseDialog(true);
                          }}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Response Dialog */}
      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {responseType === 'approved' ? 'Approve' : 'Decline'} Flash Sale Request
            </DialogTitle>
            <DialogDescription>
              {responseType === 'approved' 
                ? 'This will create an active flash sale with the proposed terms.'
                : 'Let the admin know why you\'re declining this request.'
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedRequest && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="font-medium">{selectedRequest.proposed_title}</p>
                <p className="text-sm text-muted-foreground">
                  {getDiscountDisplay(selectedRequest.proposed_discount_type, selectedRequest.proposed_discount_value)}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                {responseType === 'approved' ? 'Approval Notes (Optional)' : 'Reason for Decline'}
              </label>
              <Textarea
                value={partnerNotes}
                onChange={(e) => setPartnerNotes(e.target.value)}
                placeholder={
                  responseType === 'approved' 
                    ? 'Any additional notes for the admin...'
                    : 'Please explain why you\'re declining this request...'
                }
                rows={3}
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleRespond}
                variant={responseType === 'approved' ? 'default' : 'destructive'}
              >
                {responseType === 'approved' ? 'Approve Request' : 'Decline Request'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};