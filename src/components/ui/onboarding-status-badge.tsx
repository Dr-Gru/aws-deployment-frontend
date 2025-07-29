import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type OnboardingStatus = 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested';

interface OnboardingStatusBadgeProps {
  status: OnboardingStatus | string;
  className?: string;
  showIcon?: boolean;
  size?: 'sm' | 'default' | 'lg';
}

export function OnboardingStatusBadge({ 
  status, 
  className, 
  showIcon = true, 
  size = 'default' 
}: OnboardingStatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'approved':
        return {
          variant: 'default' as const,
          className: 'bg-green-500 hover:bg-green-600 text-white border-green-500',
          icon: CheckCircle,
          label: 'Approved',
        };
      case 'pending':
      case 'submitted':
        return {
          variant: 'secondary' as const,
          className: 'bg-gray-500 hover:bg-gray-600 text-white border-gray-500',
          icon: Clock,
          label: status === 'submitted' ? 'Submitted' : 'Pending',
        };
      case 'rejected':
        return {
          variant: 'destructive' as const,
          className: 'bg-red-500 hover:bg-red-600 text-white border-red-500',
          icon: XCircle,
          label: 'Rejected',
        };
      case 'revision_requested':
        return {
          variant: 'outline' as const,
          className: 'bg-orange-500 hover:bg-orange-600 text-white border-orange-500',
          icon: AlertCircle,
          label: 'Revision Requested',
        };
      default:
        return {
          variant: 'secondary' as const,
          className: 'bg-gray-500 hover:bg-gray-600 text-white border-gray-500',
          icon: Clock,
          label: 'Unknown',
        };
    }
  };

  const config = getStatusConfig(status);
  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    default: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    default: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  return (
    <Badge
      variant={config.variant}
      className={cn(
        config.className,
        sizeClasses[size],
        'inline-flex items-center gap-1.5 font-medium',
        className
      )}
    >
      {showIcon && (
        <IconComponent className={cn(iconSizes[size], 'flex-shrink-0')} />
      )}
      <span>{config.label}</span>
    </Badge>
  );
}