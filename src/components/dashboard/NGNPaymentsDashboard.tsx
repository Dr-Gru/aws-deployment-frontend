import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useEnhancedFinancials } from '@/hooks/useEnhancedFinancials';
import { useEnhancedOrders } from '@/hooks/useEnhancedOrders';
// Remove unused import
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  AlertTriangle,
  Eye,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface NGNPaymentsDashboardProps {
  userRole: 'vendor' | 'retailer' | 'manufacturer';
}

export const NGNPaymentsDashboard = ({ userRole }: NGNPaymentsDashboardProps) => {
  const { user } = useAuth();
  const { 
    financialSummary, 
    payouts, 
    loading: financialLoading,
    requestPayout 
  } = useEnhancedFinancials();
  const { orders, loading: ordersLoading } = useEnhancedOrders();

  // Filter orders by status for different metrics
  const paidOrders = orders.filter(order => order.status === 'paid');
  const pendingOrders = orders.filter(order => order.status === 'pending');
  const completedOrders = orders.filter(order => order.status === 'delivered' || order.status === 'completed');

  // Calculate NGN metrics
  const totalEarnings = paidOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
  const pendingEarnings = pendingOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
  const completedPayouts = payouts.filter(p => p.status === 'released').reduce((sum, p) => sum + p.net_amount, 0);

  const formatNGN = (amount: number) => `₦${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  const handleRequestPayout = async () => {
    if (financialSummary.availableBalance > 0) {
      await requestPayout(financialSummary.availableBalance);
    }
  };

  if (financialLoading || ordersLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatNGN(totalEarnings)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {paidOrders.length} completed transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatNGN(financialSummary.availableBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              Ready for payout
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatNGN(pendingEarnings)}
            </div>
            <p className="text-xs text-muted-foreground">
              {pendingOrders.length} orders awaiting payment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Escrow</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formatNGN(financialSummary.inEscrow)}
            </div>
            <p className="text-xs text-muted-foreground">
              Held pending service completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Payout Section */}
      <Card>
        <CardHeader>
          <CardTitle>Payout Management</CardTitle>
          <CardDescription>
            Request payouts in Nigerian Naira (NGN) - All transactions are processed in NGN currency
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <h4 className="font-medium">Available for Payout</h4>
              <p className="text-2xl font-bold text-green-600">
                {formatNGN(financialSummary.availableBalance)}
              </p>
            </div>
            <Button 
              onClick={handleRequestPayout}
              disabled={financialSummary.availableBalance <= 0}
              className="bg-green-600 hover:bg-green-700"
            >
              Request Payout
            </Button>
          </div>

          {/* Recent Payouts */}
          <div className="space-y-2">
            <h4 className="font-medium">Recent Payouts</h4>
            {payouts.slice(0, 5).map((payout) => (
              <div key={payout.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {payout.status === 'released' ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : payout.status === 'failed' ? (
                    <XCircle className="h-4 w-4 text-red-500" />
                  ) : (
                    <Clock className="h-4 w-4 text-orange-500" />
                  )}
                  <div>
                    <p className="font-medium">{formatNGN(payout.net_amount)}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(payout.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Badge variant={
                  payout.status === 'released' ? 'default' : 
                  payout.status === 'failed' ? 'destructive' : 
                  'secondary'
                }>
                  {payout.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Orders Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Orders Overview</CardTitle>
          <CardDescription>
            Track your orders and payments in NGN
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {orders.slice(0, 10).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatNGN(order.total_amount || 0)}</p>
                  <Badge variant={
                    order.status === 'delivered' || order.status === 'completed' ? 'default' :
                    order.status === 'paid' ? 'secondary' :
                    order.status === 'pending' ? 'outline' :
                    'destructive'
                  }>
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};