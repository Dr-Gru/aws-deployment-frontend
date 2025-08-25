import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useEnhancedFinancials } from "@/hooks/useEnhancedFinancials";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { 
  DollarSign, 
  Clock, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  FileText, 
  CreditCard,
  Download,
  Filter,
  Calendar
} from "lucide-react";

interface EnhancedFinancialDashboardProps {
  userRole: 'vendor' | 'retailer' | 'manufacturer' | 'client';
}

export const EnhancedFinancialDashboard = ({ userRole }: EnhancedFinancialDashboardProps) => {
  const { userProfile } = useAuth();
  const { formatPrice } = useGlobalCurrency();
  const {
    payouts,
    ledgerEntries,
    payoutRequests,
    financialSummary,
    loading,
    requestPayout,
    markOrderComplete,
    confirmService,
    raiseDispute,
    refreshData
  } = useEnhancedFinancials();

  const [payoutAmount, setPayoutAmount] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [showPayoutDialog, setShowPayoutDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [showDisputeDialog, setShowDisputeDialog] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'released':
      case 'confirmed':
        return 'default';
      case 'pending':
      case 'processing':
        return 'secondary';
      case 'disputed':
      case 'on_hold':
        return 'destructive';
      case 'failed':
      case 'rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const handleRequestPayout = async () => {
    try {
      await requestPayout(parseFloat(payoutAmount));
      setPayoutAmount('');
      setShowPayoutDialog(false);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleMarkComplete = async () => {
    try {
      await markOrderComplete(selectedOrderId, orderNotes);
      setOrderNotes('');
      setSelectedOrderId('');
      setShowCompleteDialog(false);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleRaiseDispute = async () => {
    try {
      await raiseDispute(selectedOrderId, disputeReason);
      setDisputeReason('');
      setSelectedOrderId('');
      setShowDisputeDialog(false);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  return (
    <div className="space-y-6">
      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatPrice(financialSummary.availableBalance)}
            </div>
            <p className="text-xs text-muted-foreground">Ready for withdrawal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Escrow</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {formatPrice(financialSummary.inEscrow)}
            </div>
            <p className="text-xs text-muted-foreground">Pending confirmation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(financialSummary.totalEarnings)}
            </div>
            <p className="text-xs text-muted-foreground">Lifetime earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payouts</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatPrice(financialSummary.pendingPayouts)}
            </div>
            <p className="text-xs text-muted-foreground">Being processed</p>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      {(userRole === 'vendor' || userRole === 'retailer' || userRole === 'manufacturer') && (
        <div className="flex gap-4">
          <Dialog open={showPayoutDialog} onOpenChange={setShowPayoutDialog}>
            <DialogTrigger asChild>
              <Button disabled={financialSummary.availableBalance <= 0}>
                <CreditCard className="h-4 w-4 mr-2" />
                Request Payout
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Payout</DialogTitle>
                <DialogDescription>
                  Request a payout from your available balance of {formatPrice(financialSummary.availableBalance)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="payoutAmount">Amount</Label>
                  <Input
                    id="payoutAmount"
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    max={financialSummary.availableBalance}
                    placeholder="Enter amount"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowPayoutDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleRequestPayout}
                    disabled={!payoutAmount || parseFloat(payoutAmount) <= 0 || parseFloat(payoutAmount) > financialSummary.availableBalance}
                  >
                    Request Payout
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button variant="outline" onClick={refreshData}>
            <Download className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      )}

      {/* Tabs for different views */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
          <TabsTrigger value="requests">Payout Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Your financial activity and balance changes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ledgerEntries.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No transactions yet</p>
                  </div>
                ) : (
                  ledgerEntries.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{entry.description || entry.transaction_type.replace('_', ' ')}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(entry.created_at).toLocaleDateString()} at {new Date(entry.created_at).toLocaleTimeString()}
                        </p>
                        <Badge variant="outline">{entry.transaction_type.replace('_', ' ')}</Badge>
                      </div>
                      <div className="text-right">
                        <p className={`font-medium ${entry.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {entry.amount >= 0 ? '+' : ''}{formatPrice(entry.amount)}
                        </p>
                        {entry.balance_after && (
                          <p className="text-sm text-muted-foreground">
                            Balance: {formatPrice(entry.balance_after)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payouts" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Payout History</CardTitle>
              <CardDescription>Track your payout releases and status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {payouts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No payouts yet</p>
                  </div>
                ) : (
                  payouts.map((payout) => (
                    <div key={payout.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusColor(payout.status)}>
                            {payout.status}
                          </Badge>
                          {payout.status === 'released' && <CheckCircle className="h-4 w-4 text-green-500" />}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Created: {new Date(payout.created_at).toLocaleDateString()}
                        </p>
                        {payout.released_at && (
                          <p className="text-sm text-muted-foreground">
                            Released: {new Date(payout.released_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatPrice(payout.net_amount)}</p>
                        <p className="text-sm text-muted-foreground">
                          Commission: {formatPrice(payout.commission_amount)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Payout Requests</CardTitle>
              <CardDescription>Your submitted payout requests and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {payoutRequests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No payout requests yet</p>
                  </div>
                ) : (
                  payoutRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusColor(request.status)}>
                            {request.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Requested: {new Date(request.requested_at).toLocaleDateString()}
                        </p>
                        {request.processed_at && (
                          <p className="text-sm text-muted-foreground">
                            Processed: {new Date(request.processed_at).toLocaleDateString()}
                          </p>
                        )}
                        {request.admin_notes && (
                          <p className="text-sm text-muted-foreground">
                            Notes: {request.admin_notes}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatPrice(request.amount)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};