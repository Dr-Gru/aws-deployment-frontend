import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { EscrowOrder, useEscrowFlow } from '@/hooks/useEscrowFlow';
import { format } from 'date-fns';

interface EscrowOrderCardProps {
  order: EscrowOrder;
  userRole: 'vendor' | 'client';
  onMarkComplete?: (orderId: string) => void;
  onConfirm?: (orderId: string) => void;
  onDispute?: (orderId: string) => void;
}

export const EscrowOrderCard: React.FC<EscrowOrderCardProps> = ({
  order,
  userRole,
  onMarkComplete,
  onConfirm,
  onDispute,
}) => {
  const { loading } = useEscrowFlow();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
      case 'in_progress':
        return <Clock className="h-4 w-4" />;
      case 'completed_by_vendor':
        return <AlertTriangle className="h-4 w-4" />;
      case 'confirmed_by_client':
      case 'paid_out':
        return <CheckCircle className="h-4 w-4" />;
      case 'disputed':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
      case 'in_progress':
        return 'default';
      case 'completed_by_vendor':
        return 'secondary';
      case 'confirmed_by_client':
      case 'paid_out':
        return 'outline';
      case 'disputed':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'in_progress':
        return 'In Progress';
      case 'completed_by_vendor':
        return 'Awaiting Confirmation';
      case 'confirmed_by_client':
        return 'Confirmed';
      case 'disputed':
        return 'Disputed';
      case 'paid_out':
        return 'Paid Out';
      default:
        return status;
    }
  };

  const canMarkComplete = userRole === 'vendor' && 
    ['pending', 'in_progress'].includes(order.escrow_status);

  const canConfirm = userRole === 'client' && 
    order.escrow_status === 'completed_by_vendor';

  const canDispute = userRole === 'client' && 
    ['in_progress', 'completed_by_vendor'].includes(order.escrow_status);

  const timeRemaining = order.auto_release_at ? 
    new Date(order.auto_release_at).getTime() - Date.now() : null;

  const hoursRemaining = timeRemaining ? Math.max(0, Math.floor(timeRemaining / (1000 * 60 * 60))) : null;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Order #{order.id.slice(-8)}</CardTitle>
          <Badge variant={getStatusColor(order.escrow_status)} className="flex items-center gap-1">
            {getStatusIcon(order.escrow_status)}
            {getStatusText(order.escrow_status)}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Amount:</span>
            <p className="font-medium">KSH {order.total_amount.toLocaleString()}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Commission:</span>
            <p className="font-medium">KSH {order.commission_amount.toLocaleString()}</p>
          </div>
        </div>

        {order.completed_at && (
          <div className="text-sm">
            <span className="text-muted-foreground">Completed:</span>
            <p className="font-medium">{format(new Date(order.completed_at), 'PPp')}</p>
          </div>
        )}

        {order.confirmed_at && (
          <div className="text-sm">
            <span className="text-muted-foreground">Confirmed:</span>
            <p className="font-medium">{format(new Date(order.confirmed_at), 'PPp')}</p>
          </div>
        )}

        {order.notes && (
          <div className="text-sm">
            <span className="text-muted-foreground">Notes:</span>
            <p className="mt-1 p-2 bg-muted rounded text-sm">{order.notes}</p>
          </div>
        )}

        {order.escrow_status === 'completed_by_vendor' && hoursRemaining !== null && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-yellow-800">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">
                Auto-release in {hoursRemaining} hours
              </span>
            </div>
            <p className="text-xs text-yellow-600 mt-1">
              Funds will be automatically released if not confirmed or disputed
            </p>
          </div>
        )}

        <Separator />

        <div className="flex gap-2 flex-wrap">
          {canMarkComplete && (
            <Button
              onClick={() => onMarkComplete?.(order.id)}
              disabled={loading}
              size="sm"
            >
              Mark Complete
            </Button>
          )}

          {canConfirm && (
            <Button
              onClick={() => onConfirm?.(order.id)}
              disabled={loading}
              size="sm"
              variant="default"
            >
              Confirm Service
            </Button>
          )}

          {canDispute && (
            <Button
              onClick={() => onDispute?.(order.id)}
              disabled={loading}
              size="sm"
              variant="destructive"
            >
              Raise Dispute
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};