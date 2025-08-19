import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, DollarSign, Shield, AlertTriangle, CheckCircle, FileText, Calendar } from 'lucide-react';
import { useFinancialOperations } from '@/hooks/useFinancialOperations';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

export const EscrowDashboard = () => {
  const { 
    escrowTransactions, 
    disputes, 
    createDispute, 
    confirmCompletion,
    availableBalance, 
    pendingEscrow,
    loading 
  } = useFinancialOperations();
  const { formatPrice } = useGlobalCurrency();
  const { user, userProfile } = useAuth();
  
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [disputeForm, setDisputeForm] = useState({
    dispute_type: 'refund_request' as 'refund_request' | 'service_dispute' | 'product_dispute',
    reason: '',
    evidence: null
  });

  const handleCreateDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTransaction) return;

    try {
      await createDispute({
        escrow_transaction_id: selectedTransaction.id,
        ...disputeForm
      });
      
      setSelectedTransaction(null);
      setDisputeForm({
        dispute_type: 'refund_request',
        reason: '',
        evidence: null
      });
    } catch (error) {
      console.error('Error creating dispute:', error);
    }
  };

  const handleConfirmCompletion = async (transaction: any) => {
    const type = transaction.order_id ? 'order' : 'appointment';
    const id = transaction.order_id || transaction.appointment_id;
    
    await confirmCompletion(type, id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'held': return 'bg-yellow-100 text-yellow-800';
      case 'released': return 'bg-green-100 text-green-800';
      case 'refunded': return 'bg-blue-100 text-blue-800';
      case 'disputed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDisputeStatusColor = (status: string) => {
    switch (status) {
      case 'initiated': return 'bg-orange-100 text-orange-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      case 'resolved_refund': return 'bg-green-100 text-green-800';
      case 'resolved_release': return 'bg-green-100 text-green-800';
      case 'escalated': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isClient = (transaction: any) => transaction.client_id === user?.id;
  const isProvider = (transaction: any) => transaction.provider_id === user?.id;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Balance Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(availableBalance)}</div>
            <p className="text-xs text-muted-foreground">
              Ready for withdrawal
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Escrow</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(pendingEscrow)}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting completion
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Disputes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {disputes.filter(d => ['initiated', 'under_review'].includes(d.status)).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="transactions">Escrow Transactions</TabsTrigger>
          <TabsTrigger value="disputes">Disputes</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Escrow Transactions</CardTitle>
              <CardDescription>
                Track funds held in escrow for your orders and services
              </CardDescription>
            </CardHeader>
            <CardContent>
              {escrowTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Escrow Transactions</h3>
                  <p className="text-muted-foreground">
                    Escrow transactions will appear here when you make purchases or provide services
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {escrowTransactions.map((transaction) => (
                    <div key={transaction.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">
                                {transaction.order_id ? 'Product Order' : 'Service Booking'}
                              </h4>
                              <Badge className={getStatusColor(transaction.status)}>
                                {transaction.status}
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {transaction.provider_type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {isClient(transaction) ? 'You purchased' : 'You provided'} • 
                              {format(new Date(transaction.created_at), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold">
                            {formatPrice(transaction.amount, transaction.currency)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Commission: {formatPrice(transaction.commission_amount, transaction.currency)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>Created {format(new Date(transaction.created_at), 'PPp')}</span>
                          {transaction.released_at && (
                            <>
                              <span>•</span>
                              <span>Released {format(new Date(transaction.released_at), 'PPp')}</span>
                            </>
                          )}
                        </div>
                        
                        <div className="flex space-x-2">
                          {/* Client can confirm completion and dispute */}
                          {isClient(transaction) && transaction.status === 'held' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleConfirmCompletion(transaction)}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Confirm Completed
                              </Button>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setSelectedTransaction(transaction)}
                                  >
                                    <AlertTriangle className="h-4 w-4 mr-2" />
                                    Dispute
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Create Dispute</DialogTitle>
                                    <DialogDescription>
                                      Provide details about the issue with this transaction
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <form onSubmit={handleCreateDispute} className="space-y-4">
                                    <div className="space-y-2">
                                      <Label htmlFor="dispute_type">Dispute Type</Label>
                                      <Select
                                        value={disputeForm.dispute_type}
                                        onValueChange={(value: any) => 
                                          setDisputeForm(prev => ({ ...prev, dispute_type: value }))
                                        }
                                      >
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="refund_request">Refund Request</SelectItem>
                                          <SelectItem value="service_dispute">Service Issue</SelectItem>
                                          <SelectItem value="product_dispute">Product Issue</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <Label htmlFor="reason">Reason</Label>
                                      <Textarea
                                        id="reason"
                                        value={disputeForm.reason}
                                        onChange={(e) => 
                                          setDisputeForm(prev => ({ ...prev, reason: e.target.value }))
                                        }
                                        placeholder="Describe the issue in detail..."
                                        required
                                      />
                                    </div>
                                    
                                    <div className="flex gap-2 pt-4">
                                      <Button type="button" variant="outline" className="flex-1">
                                        Cancel
                                      </Button>
                                      <Button type="submit" className="flex-1">
                                        Create Dispute
                                      </Button>
                                    </div>
                                  </form>
                                </DialogContent>
                              </Dialog>
                            </>
                          )}
                          
                          {/* Provider can view details */}
                          {isProvider(transaction) && (
                            <Button size="sm" variant="outline">
                              <FileText className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disputes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dispute Management</CardTitle>
              <CardDescription>
                Track and manage transaction disputes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {disputes.length === 0 ? (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Disputes</h3>
                  <p className="text-muted-foreground">
                    Dispute cases will appear here when issues arise
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {disputes.map((dispute) => (
                    <div key={dispute.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <AlertTriangle className="h-5 w-5 text-orange-500" />
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium capitalize">
                                {dispute.dispute_type.replace('_', ' ')}
                              </h4>
                              <Badge className={getDisputeStatusColor(dispute.status)}>
                                {dispute.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Created {format(new Date(dispute.created_at), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        </div>
                        
                        {dispute.resolution_amount && (
                          <div className="text-right">
                            <p className="font-semibold">
                              Resolution: {formatPrice(dispute.resolution_amount)}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-muted p-3 rounded-md mb-3">
                        <p className="text-sm">{dispute.reason}</p>
                      </div>
                      
                      {dispute.admin_notes && (
                        <div className="bg-blue-50 border border-blue-200 p-3 rounded-md mb-3">
                          <p className="text-sm font-medium text-blue-800 mb-1">Admin Notes:</p>
                          <p className="text-sm text-blue-700">{dispute.admin_notes}</p>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-muted-foreground">
                          {dispute.resolved_at ? (
                            `Resolved ${format(new Date(dispute.resolved_at), 'PPp')}`
                          ) : (
                            'Awaiting resolution'
                          )}
                        </div>
                        
                        {!dispute.resolved_at && dispute.initiated_by === user?.id && (
                          <Button size="sm" variant="outline">
                            <FileText className="h-4 w-4 mr-2" />
                            Add Evidence
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};