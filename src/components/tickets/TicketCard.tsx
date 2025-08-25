import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Clock, 
  User, 
  MessageSquare, 
  Tag,
  Calendar,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  Pause
} from 'lucide-react';
import { Ticket } from '@/hooks/useTickets';
import { format } from 'date-fns';

interface TicketCardProps {
  ticket: Ticket;
  onSelect?: (ticket: Ticket) => void;
  onStatusChange?: (ticketId: string, status: Ticket['status']) => void;
  onAssign?: (ticketId: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

const priorityColors = {
  low: 'bg-blue-100 text-blue-800 border-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  urgent: 'bg-red-100 text-red-800 border-red-200',
};

const statusColors = {
  open: 'bg-green-100 text-green-800 border-green-200',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
  pending_client: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  resolved: 'bg-purple-100 text-purple-800 border-purple-200',
  closed: 'bg-gray-100 text-gray-800 border-gray-200',
};

const statusIcons = {
  open: AlertCircle,
  in_progress: Clock,
  pending_client: Pause,
  resolved: CheckCircle2,
  closed: UserCheck,
};

export const TicketCard = ({
  ticket,
  onSelect,
  onStatusChange,
  onAssign,
  showActions = true,
  compact = false
}: TicketCardProps) => {
  const StatusIcon = statusIcons[ticket.status];

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(ticket);
    }
  };

  const handleStatusChange = (e: React.MouseEvent, status: Ticket['status']) => {
    e.stopPropagation();
    if (onStatusChange) {
      onStatusChange(ticket.id, status);
    }
  };

  const handleAssign = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAssign) {
      onAssign(ticket.id);
    }
  };

  return (
    <Card 
      className={`hover:shadow-md transition-shadow ${onSelect ? 'cursor-pointer' : ''} ${compact ? 'p-2' : ''}`}
      onClick={handleCardClick}
    >
      <CardHeader className={`pb-3 ${compact ? 'pb-2' : ''}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="font-mono text-xs">
                {ticket.ticket_number}
              </Badge>
              <Badge className={priorityColors[ticket.priority]}>
                {ticket.priority.toUpperCase()}
              </Badge>
              <Badge className={statusColors[ticket.status]}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {ticket.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
            <CardTitle className={`${compact ? 'text-base' : 'text-lg'} line-clamp-2`}>
              {ticket.title}
            </CardTitle>
          </div>
          {ticket.category && (
            <div 
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: ticket.category.color }}
              title={ticket.category.name}
            />
          )}
        </div>
      </CardHeader>

      <CardContent className={compact ? 'pt-0' : ''}>
        {!compact && (
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
            {ticket.description}
          </p>
        )}

        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {format(new Date(ticket.created_at), 'MMM dd, yyyy')}
            </div>
            
            {ticket.created_by_profile && (
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {ticket.created_by_profile.full_name || ticket.created_by_profile.email}
              </div>
            )}

            {ticket.category && (
              <div className="flex items-center gap-1">
                <Tag className="w-4 h-4" />
                {ticket.category.name}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            <span>0</span> {/* This would show response count */}
          </div>
        </div>

        {ticket.assigned_to_profile && (
          <div className="flex items-center gap-2 mb-4 p-2 bg-muted rounded">
            <Avatar className="w-6 h-6">
              <AvatarImage src="" />
              <AvatarFallback className="text-xs">
                {ticket.assigned_to_profile.full_name?.charAt(0) || 'A'}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">
              Assigned to {ticket.assigned_to_profile.full_name || ticket.assigned_to_profile.email}
            </span>
          </div>
        )}

        {ticket.tags && ticket.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {ticket.tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {showActions && (
          <div className="flex gap-2 pt-2 border-t">
            {ticket.status !== 'closed' && (
              <>
                {ticket.status === 'open' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => handleStatusChange(e, 'in_progress')}
                  >
                    Start Working
                  </Button>
                )}
                
                {ticket.status === 'in_progress' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => handleStatusChange(e, 'resolved')}
                  >
                    Mark Resolved
                  </Button>
                )}

                {!ticket.assigned_to && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleAssign}
                  >
                    Assign
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};