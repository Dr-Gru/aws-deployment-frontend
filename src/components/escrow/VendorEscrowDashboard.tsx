import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EscrowOrderCard } from './EscrowOrderCard';
import { useEscrowFlow, EscrowOrder, Payout } from '@/hooks/useEscrowFlow';
import { DollarSign, Clock, CheckCircle, Settings } from 'lucide-react';
import { format } from 'date-fns';

export const VendorEscrowDashboard: React.FC = () => {
  const {
    loading,
    markServiceComplete,
    fetchEscrowOrders,
    fetchPayouts,
    fetchVendorCommissionSettings,
    updateCommissionSettings,
  } = useEscrowFlow();

  const [orders, setOrders] = useState<EscrowOrder[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [commissionSettings, setCommissionSettings] = useState<any>(null);
  const [selectedOrder, setSelectedOrder] = useState<EscrowOrder | null>(null);
  const [markCompleteNotes, setMarkCompleteNotes] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newCommissionRate, setNewCommissionRate] = useState(10);
  const [newAutoReleaseHours, setNewAutoReleaseHours] = useState(48);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [ordersData, payoutsData, settingsData] = await Promise.all([
      fetchEscrowOrders('vendor'),
      fetchPayouts(),
      fetchVendorCommissionSettings(),
    ]);

    setOrders(ordersData);
    setPayouts(payoutsData);
    setCommissionSettings(settingsData);
    
    if (settingsData) {
      setNewCommissionRate(settingsData.commission_rate);
      setNewAutoReleaseHours(settingsData.auto_release_hours);
    }
  };

  const handleMarkComplete = async (orderId: string) => {
    if (selectedOrder?.id === orderId) {
      await markServiceComplete(orderId, markCompleteNotes);
      setSelectedOrder(null);
      setMarkCompleteNotes('');
      loadData();
    } else {
      const order = orders.find(o => o.id === orderId);
      setSelectedOrder(order || null);
    }
  };

  const handleUpdateSettings = async () => {
    await updateCommissionSettings(newCommissionRate, newAutoReleaseHours);
    setSettingsOpen(false);
    loadData();
  };

  const totalEarnings = payouts
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingPayouts = payouts
    .filter(p => ['pending', 'processing'].includes(p.status))
    .reduce((sum, p) => sum + p.amount, 0);

  const activeOrders = orders.filter(o => 
    ['pending', 'in_progress', 'completed_by_vendor'].includes(o.escrow_status)
  ).length;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KSH {totalEarnings.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payouts</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KSH {pendingPayouts.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeOrders}</div>
          </CardContent>
        </Card>
      </div>

      {/* Settings Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Escrow Management</h2>
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Commission Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="commission-rate">Commission Rate (%)</Label>
                <Input
                  id="commission-rate"
                  type="number"
                  value={newCommissionRate}
                  onChange={(e) => setNewCommissionRate(Number(e.target.value))}
                  min="0"
                  max="50"
                  step="0.1"
                />
              </div>
              <div>
                <Label htmlFor="auto-release-hours">Auto-release Hours</Label>
                <Input
                  id="auto-release-hours"
                  type="number"
                  value={newAutoReleaseHours}
                  onChange={(e) => setNewAutoReleaseHours(Number(e.target.value))}
                  min="1"
                  max="168"
                />
              </div>
              <Button onClick={handleUpdateSettings} disabled={loading} className="w-full">
                Update Settings
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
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
                userRole="vendor"
                onMarkComplete={handleMarkComplete}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="payouts" className="space-y-4">
          {payouts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No payouts found</p>
              </CardContent>
            </Card>
          ) : (
            payouts.map(payout => (
              <Card key={payout.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">KSH {payout.amount.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        Order #{payout.order_id.slice(-8)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={
                        payout.status === 'completed' ? 'outline' :
                        payout.status === 'failed' ? 'destructive' : 'default'
                      }>
                        {payout.status}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(payout.created_at), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Mark Complete Modal */}
      {selectedOrder && (
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Mark Service Complete</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Order: #{selectedOrder.id.slice(-8)}</Label>
                <p className="text-sm text-muted-foreground">
                  Amount: KSH {selectedOrder.total_amount.toLocaleString()}
                </p>
              </div>
              <div>
                <Label htmlFor="notes">Completion Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={markCompleteNotes}
                  onChange={(e) => setMarkCompleteNotes(e.target.value)}
                  placeholder="Add any notes about the completed service..."
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleMarkComplete(selectedOrder.id)}
                  disabled={loading}
                  className="flex-1"
                >
                  Confirm Mark Complete
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};