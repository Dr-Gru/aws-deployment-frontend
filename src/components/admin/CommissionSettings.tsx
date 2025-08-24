import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, TrendingUp, Users, DollarSign, Save, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { useCurrency } from '@/hooks/useCurrency';

interface CommissionSetting {
  id: string;
  role: 'vendor' | 'retailer' | 'manufacturer';
  commission_rate: number;
  is_active: boolean;
  updated_at: string;
}

interface CommissionTransaction {
  id: string;
  business_role: string;
  transaction_type: string;
  transaction_amount: number;
  commission_amount: number;
  commission_rate: number;
  payment_status: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  } | null;
}

const CommissionSettings = () => {
  const [commissionSettings, setCommissionSettings] = useState<CommissionSetting[]>([]);
  const [transactions, setTransactions] = useState<CommissionTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { symbol } = useCurrency();

  const roleDisplayNames = {
    vendor: 'Vendors',
    retailer: 'Retailers', 
    manufacturer: 'Manufacturers'
  };

  const roleDescriptions = {
    vendor: 'Commission on service bookings',
    retailer: 'Commission on product purchases',
    manufacturer: 'Commission on restock orders'
  };

  useEffect(() => {
    fetchCommissionSettings();
    fetchCommissionTransactions();
  }, []);

  const fetchCommissionSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('commission_settings')
        .select('*')
        .in('role', ['vendor', 'retailer', 'manufacturer'])
        .order('role');

      if (error) throw error;
      // Filter and cast the data to ensure type safety
      const filteredData = (data || []).filter(item => 
        ['vendor', 'retailer', 'manufacturer'].includes(item.role)
      ) as CommissionSetting[];
      setCommissionSettings(filteredData);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load commission settings",
        variant: "destructive"
      });
    }
  };

  const fetchCommissionTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('commission_transactions')
        .select(`
          id,
          business_role,
          transaction_type,
          transaction_amount,
          commission_amount,
          commission_rate,
          payment_status,
          created_at,
          profiles!business_user_id(full_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      // Transform the data to match our interface
      const transformedData = (data || []).map(item => ({
        ...item,
        profiles: Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      })) as CommissionTransaction[];
      setTransactions(transformedData);
    } catch (error: any) {
      toast({
        title: "Error", 
        description: "Failed to load commission transactions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateCommissionRate = async (role: string, newRate: number) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('commission_settings')
        .update({ commission_rate: newRate })
        .eq('role', role as any);

      if (error) throw error;

      setCommissionSettings(prev => 
        prev.map(setting => 
          setting.role === role 
            ? { ...setting, commission_rate: newRate }
            : setting
        )
      );

      toast({
        title: "Success",
        description: `${roleDisplayNames[role as keyof typeof roleDisplayNames]} commission rate updated to ${newRate}%`
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update commission rate",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600">Pending</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalCommissionToday = transactions
    .filter(t => {
      const today = new Date().toDateString();
      return new Date(t.created_at).toDateString() === today && t.payment_status === 'completed';
    })
    .reduce((sum, t) => sum + t.commission_amount, 0);

  const totalCommissionMonth = transactions
    .filter(t => {
      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();
      const transactionDate = new Date(t.created_at);
      return transactionDate.getMonth() === thisMonth && 
             transactionDate.getFullYear() === thisYear && 
             t.payment_status === 'completed';
    })
    .reduce((sum, t) => sum + t.commission_amount, 0);

  const transactionsByRole = transactions.reduce((acc, t) => {
    if (!acc[t.business_role]) acc[t.business_role] = 0;
    if (t.payment_status === 'completed') acc[t.business_role] += t.commission_amount;
    return acc;
  }, {} as Record<string, number>);

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Commission Management</h1>
          <p className="text-muted-foreground">
            Manage real-time commission rates and track revenue
          </p>
        </div>
      </div>

      {/* Revenue Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Commission</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{symbol}{totalCommissionToday.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Real-time deductions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Commission</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{symbol}{totalCommissionMonth.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Business Users</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Object.keys(transactionsByRole).length}</div>
            <p className="text-xs text-muted-foreground">With transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transaction Count</CardTitle>
            <Settings className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground">Total processed</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Commission Rates</TabsTrigger>
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          <TabsTrigger value="analytics">Revenue Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Commission Rate Settings</CardTitle>
              <CardDescription>
                Set real-time commission rates for each business role. Changes apply immediately to new transactions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {commissionSettings.map((setting) => (
                  <CommissionRateCard
                    key={setting.id}
                    setting={setting}
                    onUpdate={updateCommissionRate}
                    saving={saving}
                    roleDisplay={roleDisplayNames[setting.role]}
                    description={roleDescriptions[setting.role]}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Commission Transactions</CardTitle>
              <CardDescription>
                Real-time commission deductions from business users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.slice(0, 20).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{transaction.profiles?.full_name || 'Unknown User'}</span>
                        <Badge variant="outline">{transaction.business_role}</Badge>
                        {getStatusBadge(transaction.payment_status)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {transaction.transaction_type.replace('_', ' ')} | Rate: {transaction.commission_rate}%
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(transaction.created_at).toLocaleDateString()} at {new Date(transaction.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{symbol}{transaction.commission_amount.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">from {symbol}{transaction.transaction_amount.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {Object.entries(transactionsByRole).map(([role, amount]) => (
              <Card key={role}>
                <CardHeader>
                  <CardTitle className="text-lg">{roleDisplayNames[role as keyof typeof roleDisplayNames] || role}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{symbol}{amount.toFixed(2)}</div>
                  <p className="text-sm text-muted-foreground">Total commission earned</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

interface CommissionRateCardProps {
  setting: CommissionSetting;
  onUpdate: (role: string, rate: number) => void;
  saving: boolean;
  roleDisplay: string;
  description: string;
}

const CommissionRateCard = ({ setting, onUpdate, saving, roleDisplay, description }: CommissionRateCardProps) => {
  const [rate, setRate] = useState(setting.commission_rate.toString());
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setRate(setting.commission_rate.toString());
    setHasChanges(false);
  }, [setting.commission_rate]);

  const handleRateChange = (value: string) => {
    setRate(value);
    setHasChanges(value !== setting.commission_rate.toString());
  };

  const handleSave = () => {
    const numericRate = parseFloat(rate);
    if (numericRate >= 0 && numericRate <= 50) {
      onUpdate(setting.role, numericRate);
      setHasChanges(false);
    }
  };

  return (
    <Card className="border-2">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold">{roleDisplay}</h3>
              <Badge variant={setting.is_active ? "default" : "secondary"}>
                {setting.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <Label htmlFor={`rate-${setting.role}`} className="text-sm font-medium">
                Commission Rate (%)
              </Label>
              <div className="flex items-center space-x-2 mt-1">
                <Input
                  id={`rate-${setting.role}`}
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  value={rate}
                  onChange={(e) => handleRateChange(e.target.value)}
                  className="w-20 text-center"
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            </div>
            
            {hasChanges && (
              <Button 
                onClick={handleSave}
                disabled={saving}
                size="sm"
              >
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
            )}
          </div>
        </div>

        {hasChanges && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Changes will apply immediately to new transactions
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CommissionSettings;