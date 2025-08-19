import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Download,
  Calendar,
  Filter
} from 'lucide-react';
import { useFinancialOperations } from '@/hooks/useFinancialOperations';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { format } from 'date-fns';

export const FinancialLedger = () => {
  const { 
    ledgerEntries, 
    availableBalance, 
    totalCommissions,
    loading 
  } = useFinancialOperations();
  const { formatPrice } = useGlobalCurrency();
  
  const [filterType, setFilterType] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('30');

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'payment_in':
      case 'escrow_release':
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />;
      case 'commission_deduction':
      case 'payout':
      case 'refund':
      case 'escrow_hold':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      case 'adjustment':
        return <DollarSign className="h-4 w-4 text-blue-600" />;
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'payment_in':
      case 'escrow_release':
        return 'bg-green-100 text-green-800';
      case 'commission_deduction':
        return 'bg-orange-100 text-orange-800';
      case 'payout':
        return 'bg-blue-100 text-blue-800';
      case 'refund':
        return 'bg-red-100 text-red-800';
      case 'escrow_hold':
        return 'bg-yellow-100 text-yellow-800';
      case 'adjustment':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTransactionSign = (type: string) => {
    return ['payment_in', 'escrow_release', 'adjustment'].includes(type) ? '+' : '-';
  };

  const filteredEntries = ledgerEntries.filter(entry => {
    if (filterType !== 'all' && entry.transaction_type !== filterType) {
      return false;
    }
    
    const entryDate = new Date(entry.created_at);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(dateRange));
    
    return entryDate >= cutoffDate;
  });

  // Calculate metrics
  const totalIncome = ledgerEntries
    .filter(entry => ['payment_in', 'escrow_release'].includes(entry.transaction_type))
    .reduce((sum, entry) => sum + Number(entry.amount), 0);

  const totalExpenses = ledgerEntries
    .filter(entry => ['commission_deduction', 'payout', 'refund', 'escrow_hold'].includes(entry.transaction_type))
    .reduce((sum, entry) => sum + Number(entry.amount), 0);

  const netIncome = totalIncome - totalExpenses;

  const exportData = () => {
    const csvContent = [
      ['Date', 'Type', 'Amount', 'Currency', 'Reference', 'Description'].join(','),
      ...filteredEntries.map(entry => [
        format(new Date(entry.created_at), 'yyyy-MM-dd HH:mm:ss'),
        entry.transaction_type,
        `${getTransactionSign(entry.transaction_type)}${entry.amount}`,
        entry.currency,
        entry.reference_id || '',
        entry.metadata?.description || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-ledger-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Financial Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(availableBalance)}</div>
            <p className="text-xs text-muted-foreground">
              Current available funds
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatPrice(totalIncome)}</div>
            <p className="text-xs text-muted-foreground">
              All time earnings
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commissions</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatPrice(totalCommissions)}</div>
            <p className="text-xs text-muted-foreground">
              Platform fees paid
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Income</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatPrice(netIncome)}
            </div>
            <p className="text-xs text-muted-foreground">
              After all deductions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Ledger */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Financial Ledger</CardTitle>
              <CardDescription>
                Complete history of all financial transactions
              </CardDescription>
            </div>
            <Button onClick={exportData} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
          
          {/* Filters */}
          <div className="flex gap-4 pt-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Transactions</SelectItem>
                  <SelectItem value="payment_in">Payments In</SelectItem>
                  <SelectItem value="commission_deduction">Commissions</SelectItem>
                  <SelectItem value="payout">Payouts</SelectItem>
                  <SelectItem value="refund">Refunds</SelectItem>
                  <SelectItem value="escrow_hold">Escrow Hold</SelectItem>
                  <SelectItem value="escrow_release">Escrow Release</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredEntries.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Transactions</h3>
              <p className="text-muted-foreground">
                Financial transactions will appear here once you start using the platform
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center space-x-3">
                    {getTransactionIcon(entry.transaction_type)}
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium capitalize">
                          {entry.transaction_type.replace('_', ' ')}
                        </p>
                        <Badge className={getTransactionColor(entry.transaction_type)}>
                          {entry.transaction_type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span>{format(new Date(entry.created_at), 'MMM dd, yyyy HH:mm')}</span>
                        {entry.reference_type && entry.reference_id && (
                          <>
                            <span>•</span>
                            <span className="capitalize">{entry.reference_type}</span>
                          </>
                        )}
                        {entry.provider_transaction_id && (
                          <>
                            <span>•</span>
                            <span className="font-mono text-xs">
                              {entry.provider_transaction_id.slice(-8)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={`font-semibold ${
                      getTransactionSign(entry.transaction_type) === '+' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {getTransactionSign(entry.transaction_type)}{formatPrice(entry.amount, entry.currency)}
                    </p>
                    {entry.metadata?.description && (
                      <p className="text-xs text-muted-foreground">
                        {entry.metadata.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};