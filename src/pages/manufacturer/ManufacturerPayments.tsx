
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreditCard, DollarSign, Calendar, AlertTriangle, Plus, Settings } from 'lucide-react';

const ManufacturerPayments = () => {
  const [selectedMethod, setSelectedMethod] = useState('card');

  const paymentMethods = [
    {
      id: 'card-1',
      type: 'credit_card',
      last4: '4532',
      brand: 'Visa',
      expiry: '12/25',
      isDefault: true,
    },
    {
      id: 'bank-1',
      type: 'bank_account',
      last4: '7890',
      bank: 'Chase Bank',
      accountType: 'Checking',
      isDefault: false,
    },
  ];

  const commissionHistory = [
    {
      id: 'COM-001',
      period: 'January 2024',
      revenue: 12489.50,
      commission: 1248.95,
      rate: 10,
      status: 'paid',
      dueDate: '2024-01-30',
      paidDate: '2024-01-29',
    },
    {
      id: 'COM-002',
      period: 'February 2024',
      revenue: 15642.30,
      commission: 1564.23,
      rate: 10,
      status: 'pending',
      dueDate: '2024-02-28',
      paidDate: null,
    },
    {
      id: 'COM-003',
      period: 'March 2024',
      revenue: 18735.75,
      commission: 1873.58,
      rate: 10,
      status: 'upcoming',
      dueDate: '2024-03-31',
      paidDate: null,
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="default" className="bg-green-100 text-green-800">Paid</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600">Pending</Badge>;
      case 'upcoming':
        return <Badge variant="outline" className="text-blue-600">Upcoming</Badge>;
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'credit_card':
        return <CreditCard className="h-4 w-4" />;
      case 'bank_account':
        return <DollarSign className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const totalCommissionDue = commissionHistory
    .filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + c.commission, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payment Management</h1>
          <p className="text-muted-foreground">
            Manage payment methods and commission payments
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Payment Method
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Due</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCommissionDue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Next payment due Feb 28</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$15,642</div>
            <p className="text-xs text-muted-foreground">+25% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Rate</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">10%</div>
            <p className="text-xs text-muted-foreground">Standard rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Methods</CardTitle>
            <CreditCard className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paymentMethods.length}</div>
            <p className="text-xs text-muted-foreground">Active methods</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="methods" className="space-y-4">
        <TabsList>
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
          <TabsTrigger value="history">Commission History</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="methods" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods</CardTitle>
              <CardDescription>
                Manage your payment methods for commission deductions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <Card key={method.id} className={`border-2 ${method.isDefault ? 'border-primary' : 'border-border'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getPaymentMethodIcon(method.type)}
                          <div>
                            <p className="font-medium">
                              {method.type === 'credit_card' ? `${method.brand} ending in ${method.last4}` : `${method.bank} ending in ${method.last4}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {method.type === 'credit_card' ? `Expires ${method.expiry}` : method.accountType}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {method.isDefault && (
                            <Badge variant="default">Default</Badge>
                          )}
                          <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="mt-4">
                <Button variant="outline" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Payment Method
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Commission History</CardTitle>
              <CardDescription>
                Track your commission payments and revenue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {commissionHistory.map((commission) => (
                  <div key={commission.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{commission.period}</span>
                        {getStatusBadge(commission.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Revenue: ${commission.revenue.toFixed(2)} | Rate: {commission.rate}%
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Due: {commission.dueDate}
                        {commission.paidDate && ` | Paid: ${commission.paidDate}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">${commission.commission.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">Commission</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment Settings</CardTitle>
              <CardDescription>
                Configure your payment preferences and schedules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Payment Schedule</label>
                <select className="w-full p-2 border rounded-md">
                  <option>Monthly</option>
                  <option>Bi-weekly</option>
                  <option>Weekly</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Auto-pay Commission</label>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">Automatically deduct commission from default payment method</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Payment Notifications</label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-sm">Email notifications for upcoming payments</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-sm">SMS notifications for overdue payments</span>
                  </div>
                </div>
              </div>
              <Button className="w-full">Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ManufacturerPayments;
