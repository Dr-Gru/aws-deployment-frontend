import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Play, Square, Edit, Trash2 } from "lucide-react";
import { LiveShoppingSession } from '@/hooks/useLiveShoppingSessions';
import { formatDistanceToNow, format } from 'date-fns';

interface LiveSessionCardProps {
  session: LiveShoppingSession;
  onStart?: (session: LiveShoppingSession) => void;
  onEnd?: (session: LiveShoppingSession) => void;
  onEdit?: (session: LiveShoppingSession) => void;
  onDelete?: (session: LiveShoppingSession) => void;
  onJoin?: (session: LiveShoppingSession) => void;
  isOwner?: boolean;
  showActions?: boolean;
}

export const LiveSessionCard = ({ 
  session, 
  onStart, 
  onEnd, 
  onEdit, 
  onDelete, 
  onJoin,
  isOwner = false,
  showActions = true 
}: LiveSessionCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live':
        return 'bg-red-500 text-white';
      case 'scheduled':
        return 'bg-blue-500 text-white';
      case 'ended':
        return 'bg-gray-500 text-white';
      case 'cancelled':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'live':
        return 'LIVE';
      case 'scheduled':
        return 'Scheduled';
      case 'ended':
        return 'Ended';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const isLive = session.status === 'live';
  const isScheduled = session.status === 'scheduled';
  const canStart = isOwner && isScheduled && new Date(session.scheduled_start) <= new Date();
  const canEnd = isOwner && isLive;

  return (
    <Card className={`hover:shadow-md transition-shadow ${isLive ? 'ring-2 ring-red-500' : ''}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-lg">{session.title}</CardTitle>
            <Badge className={getStatusColor(session.status)}>
              {isLive && <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-1" />}
              {getStatusText(session.status)}
            </Badge>
          </div>
          {session.max_viewers && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {session.max_viewers}
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {session.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {session.description}
          </p>
        )}
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Scheduled: {format(new Date(session.scheduled_start), 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{format(new Date(session.scheduled_start), 'HH:mm')}</span>
            {!isScheduled && (
              <span className="text-xs">
                ({formatDistanceToNow(new Date(session.actual_start || session.scheduled_start), { addSuffix: true })})
              </span>
            )}
          </div>
          {session.product_ids && session.product_ids.length > 0 && (
            <div className="text-xs text-muted-foreground">
              {session.product_ids.length} product{session.product_ids.length !== 1 ? 's' : ''} featured
            </div>
          )}
        </div>
        
        {showActions && (
          <div className="flex gap-2 pt-2">
            {isOwner ? (
              <>
                {canStart && (
                  <Button 
                    size="sm" 
                    className="flex items-center gap-1"
                    onClick={() => onStart?.(session)}
                  >
                    <Play className="h-4 w-4" />
                    Start Live
                  </Button>
                )}
                {canEnd && (
                  <Button 
                    size="sm" 
                    variant="secondary"
                    className="flex items-center gap-1"
                    onClick={() => onEnd?.(session)}
                  >
                    <Square className="h-4 w-4" />
                    End Stream
                  </Button>
                )}
                {isScheduled && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="flex items-center gap-1"
                    onClick={() => onEdit?.(session)}
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                )}
                {!isLive && (
                  <Button 
                    size="sm" 
                    variant="destructive"
                    className="flex items-center gap-1"
                    onClick={() => onDelete?.(session)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                )}
              </>
            ) : (
              <>
                {isLive && (
                  <Button 
                    size="sm" 
                    className="flex items-center gap-1 bg-red-500 hover:bg-red-600"
                    onClick={() => onJoin?.(session)}
                  >
                    <Play className="h-4 w-4" />
                    Join Live
                  </Button>
                )}
                {isScheduled && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    disabled
                  >
                    Starts {formatDistanceToNow(new Date(session.scheduled_start), { addSuffix: true })}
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