import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFlashSales } from '@/hooks/useFlashSales';
import { useFlashSaleRequests } from '@/hooks/useFlashSaleRequests';
import { FlashSaleRequestForm } from './FlashSaleRequestForm';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CalendarDays, Clock, DollarSign, Package, Users, Eye, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export const FlashSaleManager = () => {
  const { flashSales, loading: salesLoading } = useFlashSales();
  const { requests, loading: requestsLoading, getPendingRequests, getRequestsByStatus } = useFlashSaleRequests();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success';
      case 'expired': return 'bg-muted';
      case 'cancelled': return 'bg-destructive';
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

  const formatTimeRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    
    if (end <= now) return 'Expired';
    
    return `Ends ${formatDistanceToNow(end, { addSuffix: true })}`;
  };

  const pendingRequests = getPendingRequests();
  const approvedRequests = getRequestsByStatus('approved');
  const declinedRequests = getRequestsByStatus('declined');

  if (salesLoading || requestsLoading) {
    return <div className="p-6">Loading flash sales...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Flash Sale Management</h1>
          <p className="text-muted-foreground">Manage flash sales and partner requests</p>
        </div>
        <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
          <DialogTrigger asChild>
            <Button>
              <Send className="w-4 h-4 mr-2" />
              Send Request to Partner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Flash Sale Request</DialogTitle>
              <DialogDescription>
                Send a flash sale proposal to a partner for their approval
              </DialogDescription>
            </DialogHeader>
            <FlashSaleRequestForm onSuccess={() => setShowRequestForm(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="flex items-center p-4">
            <Package className="h-8 w-8 text-primary mr-3" />
            <div>
              <p className="text-2xl font-bold">{flashSales.length}</p>
              <p className="text-xs text-muted-foreground">Total Sales</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <Clock className="h-8 w-8 text-success mr-3" />
            <div>
              <p className="text-2xl font-bold">{flashSales.filter(s => s.status === 'active').length}</p>
              <p className="text-xs text-muted-foreground">Active Sales</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <Users className="h-8 w-8 text-warning mr-3" />
            <div>
              <p className="text-2xl font-bold">{pendingRequests.length}</p>
              <p className="text-xs text-muted-foreground">Pending Requests</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <DollarSign className="h-8 w-8 text-info mr-3" />
            <div>
              <p className="text-2xl font-bold">{approvedRequests.length}</p>
              <p className="text-xs text-muted-foreground">Approved Requests</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active-sales" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active-sales">Active Sales</TabsTrigger>
          <TabsTrigger value="requests">Partner Requests</TabsTrigger>
          <TabsTrigger value="all-sales">All Sales</TabsTrigger>
        </TabsList>

        <TabsContent value="active-sales" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashSales.filter(sale => sale.status === 'active').map((sale) => (
              <Card key={sale.id} className="overflow-hidden">
                {sale.image_url && (
                  <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url(${sale.image_url})` }} />
                )}
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{sale.title}</CardTitle>
                    <Badge className={getStatusColor(sale.status)}>
                      {sale.status}
                    </Badge>
                  </div>
                  <CardDescription>{sale.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Discount:</span>
                    <Badge variant="secondary">
                      {getDiscountDisplay(sale.discount_type, sale.discount_value)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Partner:</span>
                    <span className="text-sm font-medium">{sale.partner?.business_name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Stock:</span>
                    <span className="text-sm">{sale.stock_remaining || 'Unlimited'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Time:</span>
                    <span className="text-sm">{formatTimeRemaining(sale.end_date)}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {flashSales.filter(sale => sale.status === 'active').length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">No active flash sales</p>
                <p className="text-muted-foreground">Send requests to partners to create flash sales</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.map((request) => (
              <Card key={request.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{request.proposed_title}</CardTitle>
                    <Badge className={getStatusColor(request.status)}>
                      {request.status}
                    </Badge>
                  </div>
                  <CardDescription>{request.partner?.business_name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Discount:</span>
                    <Badge variant="secondary">
                      {getDiscountDisplay(request.proposed_discount_type, request.proposed_discount_value)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Start:</span>
                    <span className="text-sm">{new Date(request.proposed_start_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">End:</span>
                    <span className="text-sm">{new Date(request.proposed_end_date).toLocaleDateString()}</span>
                  </div>
                  {request.partner_response && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-muted-foreground">Partner Response:</p>
                      <p className="text-sm">{request.partner_notes || request.partner_response}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          {requests.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <Send className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">No requests sent yet</p>
                <p className="text-muted-foreground">Start by sending flash sale requests to partners</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="all-sales" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashSales.map((sale) => (
              <Card key={sale.id} className="overflow-hidden">
                {sale.image_url && (
                  <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url(${sale.image_url})` }} />
                )}
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{sale.title}</CardTitle>
                    <Badge className={getStatusColor(sale.status)}>
                      {sale.status}
                    </Badge>
                  </div>
                  <CardDescription>{sale.partner?.business_name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Discount:</span>
                    <Badge variant="secondary">
                      {getDiscountDisplay(sale.discount_type, sale.discount_value)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Created:</span>
                    <span className="text-sm">{new Date(sale.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Period:</span>
                    <span className="text-sm">
                      {new Date(sale.start_date).toLocaleDateString()} - {new Date(sale.end_date).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};