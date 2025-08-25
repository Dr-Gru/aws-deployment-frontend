import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EnhancedFinancialDashboard } from "@/components/financial/EnhancedFinancialDashboard";
import { NGNPaymentsDashboard } from "@/components/dashboard/NGNPaymentsDashboard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const RetailerPayments = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => navigate('/retailer')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Payment Management</h1>
          <p className="text-muted-foreground">Track your earnings, payouts, and commission history</p>
        </div>
      </div>

      {/* Payment Dashboard Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>  
          <TabsTrigger value="detailed">Detailed View</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <NGNPaymentsDashboard userRole="retailer" />
        </TabsContent>

        <TabsContent value="detailed" className="mt-6">
          <EnhancedFinancialDashboard userRole="retailer" />
        </TabsContent>
      </Tabs>

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Information</CardTitle>
          <CardDescription>Understanding your retailer payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium">Commission Structure</h4>
              <p className="text-sm text-muted-foreground">
                Commission rates vary by product category and are deducted from your earnings automatically.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Payout Schedule</h4>
              <p className="text-sm text-muted-foreground">
                Request payouts anytime from your available balance. Processing typically takes 2-5 business days.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Escrow Protection</h4>
              <p className="text-sm text-muted-foreground">
                Funds are held in escrow until orders are confirmed delivered to protect both buyers and sellers.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Currency</h4>
              <p className="text-sm text-muted-foreground">
                All transactions are processed in Nigerian Naira (NGN) for local market efficiency.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RetailerPayments;