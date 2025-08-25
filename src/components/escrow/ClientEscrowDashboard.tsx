import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EscrowOrderCard } from './EscrowOrderCard';
import { useEscrowFlow, EscrowOrder, Dispute } from '@/hooks/useEscrowFlow';
import { ShoppingCart, Clock, AlertTriangle, Star } from 'lucide-react';

export const ClientEscrowDashboard: React.FC = () => {
  const {
    loading,
    confirmService,
    raiseDispute,
    fetchEscrowOrders,
    fetchDisputes,
  } = useEscrowFlow();

  const [orders, setOrders] = useState<EscrowOrder[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<EscrowOrder | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [disputeDialogOpen, setDisputeDialogOpen] = useState(false);
  
  // Confirmation form state
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  
  // Dispute form state
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeEvidence, setDisputeEvidence] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [ordersData, disputesData] = await Promise.all([
      fetchEscrowOrders('client'),
      fetchDisputes(),
    ]);

    setOrders(ordersData);
    setDisputes(disputesData);
  };

  const handleConfirm = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    setSelectedOrder(order || null);
    setConfirmDialogOpen(true);
  };

  const handleDispute = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    setSelectedOrder(order || null);
    setDisputeDialogOpen(true);
  };

  const submitConfirmation = async () => {
    if (!selectedOrder) return;

    await confirmService(selectedOrder.id, rating, review);
    setConfirmDialogOpen(false);
    setSelectedOrder(null);
    setRating(5);
    setReview('');
    loadData();
  };

  const submitDispute = async () => {
    if (!selectedOrder || !disputeReason) return;

    const evidence = disputeEvidence ? { description: disputeEvidence } : {};
    await raiseDispute(selectedOrder.id, disputeReason, evidence);
    setDisputeDialogOpen(false);
    setSelectedOrder(null);
    setDisputeReason('');
    setDisputeEvidence('');
    loadData();
  };

  const totalSpent = orders
    .filter(o => ['confirmed_by_client', 'paid_out'].includes(o.escrow_status))
    .reduce((sum, o) => sum + o.total_amount, 0);

  const pendingOrders = orders.filter(o => 
    ['pending', 'in_progress', 'completed_by_vendor'].includes(o.escrow_status)
  ).length;

  const awaitingConfirmation = orders.filter(o => 
    o.escrow_status === 'completed_by_vendor'
  ).length;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KSH {totalSpent.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOrders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Awaiting Confirmation</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{awaitingConfirmation}</div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-bold">Order Management</h2>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="disputes">Disputes</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          {orders.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No orders found</p>
              </CardContent>
            </Card>
          ) : (
            orders.map(order => (
              <EscrowOrderCard
                key={order.id}
                order={order}
                userRole="client"
                onConfirm={handleConfirm}
                onDispute={handleDispute}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="disputes" className="space-y-4">
          {disputes.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No disputes found</p>
              </CardContent>
            </Card>
          ) : (
            disputes.map(dispute => (
              <Card key={dispute.id}>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Dispute #{dispute.id.slice(-8)}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        dispute.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                        dispute.status === 'resolved_client' ? 'bg-green-100 text-green-800' :
                        dispute.status === 'resolved_vendor' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {dispute.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Order: #{dispute.order_id.slice(-8)}
                    </p>
                    <p className="text-sm">{dispute.reason}</p>
                    {dispute.admin_notes && (
                      <div className="mt-2 p-2 bg-muted rounded text-sm">
                        <strong>Admin Notes:</strong> {dispute.admin_notes}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Service Completion</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedOrder && (
              <div>
                <Label>Order: #{selectedOrder.id.slice(-8)}</Label>
                <p className="text-sm text-muted-foreground">
                  Amount: KSH {selectedOrder.total_amount.toLocaleString()}
                </p>
              </div>
            )}
            
            <div>
              <Label>Rating</Label>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-1 ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                  >
                    <Star className="h-5 w-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="review">Review (Optional)</Label>
              <Textarea
                id="review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience with this service..."
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={submitConfirmation}
                disabled={loading}
                className="flex-1"
              >
                Confirm & Release Payment
              </Button>
              <Button
                variant="outline"
                onClick={() => setConfirmDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dispute Dialog */}
      <Dialog open={disputeDialogOpen} onOpenChange={setDisputeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise a Dispute</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedOrder && (
              <div>
                <Label>Order: #{selectedOrder.id.slice(-8)}</Label>
                <p className="text-sm text-muted-foreground">
                  Amount: KSH {selectedOrder.total_amount.toLocaleString()}
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="dispute-reason">Reason for Dispute</Label>
              <Select value={disputeReason} onValueChange={setDisputeReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="service_not_delivered">Service not delivered</SelectItem>
                  <SelectItem value="poor_quality">Poor quality service</SelectItem>
                  <SelectItem value="not_as_described">Service not as described</SelectItem>
                  <SelectItem value="vendor_unresponsive">Vendor unresponsive</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="dispute-evidence">Additional Details</Label>
              <Textarea
                id="dispute-evidence"
                value={disputeEvidence}
                onChange={(e) => setDisputeEvidence(e.target.value)}
                placeholder="Provide additional details or evidence for your dispute..."
                rows={4}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={submitDispute}
                disabled={loading || !disputeReason}
                variant="destructive"
                className="flex-1"
              >
                Submit Dispute
              </Button>
              <Button
                variant="outline"
                onClick={() => setDisputeDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};