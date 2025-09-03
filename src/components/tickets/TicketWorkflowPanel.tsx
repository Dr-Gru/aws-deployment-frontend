import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Clock, 
  User, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  UserCheck,
  Play,
  UserPlus,
  AlertCircle
} from 'lucide-react';
import { Ticket } from '@/hooks/useTickets';
import { useTicketWorkflow } from '@/hooks/useTicketWorkflow';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';

interface TicketWorkflowPanelProps {
  ticket: Ticket;
  onTicketUpdate?: () => void;
}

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
  pending_client: User,
  resolved: CheckCircle2,
  closed: UserCheck,
};

export const TicketWorkflowPanel = ({ ticket, onTicketUpdate }: TicketWorkflowPanelProps) => {
  const [newMessage, setNewMessage] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [sending, setSending] = useState(false);
  
  const { 
    conversations, 
    auditLogs, 
    loading, 
    fetchConversations, 
    fetchAuditLogs,
    addConversationMessage,
    startWorkingOnTicket,
    assignTicket,
    changeTicketStatus
  } = useTicketWorkflow();
  
  const { assignments } = useStaffAssignments();

  const StatusIcon = statusIcons[ticket.status];
  const availableStaff = assignments.filter(a => a.is_active && (a.role === 'support' || a.role === 'business_dev'));

  useEffect(() => {
    if (ticket.id) {
      fetchConversations(ticket.id);
      fetchAuditLogs(ticket.id);
    }
  }, [ticket.id, fetchConversations, fetchAuditLogs]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const success = await addConversationMessage(ticket.id, newMessage);
      if (success) {
        setNewMessage('');
        onTicketUpdate?.();
      }
    } finally {
      setSending(false);
    }
  };

  const handleStartWorking = async () => {
    const success = await startWorkingOnTicket(ticket.id);
    if (success) {
      onTicketUpdate?.();
    }
  };

  const handleAssign = async () => {
    if (!selectedAssignee) {
      toast({
        title: 'Error',
        description: 'Please select a staff member to assign',
        variant: 'destructive',
      });
      return;
    }

    const success = await assignTicket(ticket.id, selectedAssignee);
    if (success) {
      setShowAssignModal(false);
      setSelectedAssignee('');
      onTicketUpdate?.();
    }
  };

  const handleStatusChange = async (newStatus: 'resolved' | 'closed') => {
    const success = await changeTicketStatus(ticket.id, newStatus);
    if (success) {
      onTicketUpdate?.();
    }
  };

  return (
    <div className="space-y-6">
      {/* Ticket Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="font-mono">
                {ticket.ticket_number}
              </Badge>
              <Badge className={statusColors[ticket.status]}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {ticket.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
            
            <div className="flex gap-2">
              {ticket.status === 'open' && (
                <Button size="sm" onClick={handleStartWorking}>
                  <Play className="w-4 h-4 mr-1" />
                  Start Working
                </Button>
              )}
              
              {ticket.status === 'in_progress' && (
                <Button size="sm" onClick={() => handleStatusChange('resolved')}>
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Mark Resolved
                </Button>
              )}
              
              {!ticket.assigned_to && ticket.status !== 'closed' && (
                <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <UserPlus className="w-4 h-4 mr-1" />
                      Assign
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Assign Ticket</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Select value={selectedAssignee} onValueChange={setSelectedAssignee}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select staff member" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableStaff.map((staff) => (
                            <SelectItem key={staff.user_id} value={staff.user_id}>
                              {staff.user_profile?.full_name || staff.user_profile?.email} 
                              ({staff.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowAssignModal(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAssign}>
                          Assign
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
          
          <div>
            <CardTitle className="text-xl">{ticket.title}</CardTitle>
            <p className="text-muted-foreground mt-2">{ticket.description}</p>
          </div>
          
          {ticket.assigned_to_profile && (
            <div className="flex items-center gap-2 p-2 bg-muted rounded">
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
        </CardHeader>
      </Card>

      {/* Conversation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Conversation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="text-center py-4">Loading conversation...</div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              No messages yet. Start the conversation below.
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {conversations.map((message) => (
                <div key={message.id} className="flex gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="text-xs">
                      {message.created_by_profile?.full_name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">
                        {message.created_by_profile?.full_name || message.created_by_profile?.email}
                      </span>
                      {message.created_by_profile?.role && (
                        <Badge variant="secondary" className="text-xs">
                          {message.created_by_profile.role}
                        </Badge>
                      )}
                      {message.is_internal && (
                        <Badge variant="outline" className="text-xs">
                          Internal
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(message.created_at), 'MMM dd, HH:mm')}
                      </span>
                    </div>
                    <div className="bg-muted p-3 rounded-lg">
                      <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Separator />

          {/* Reply Form */}
          <div className="space-y-3">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your reply..."
              rows={3}
            />
            <div className="flex justify-end">
              <Button onClick={handleSendMessage} disabled={sending || !newMessage.trim()}>
                <Send className="w-4 h-4 mr-1" />
                {sending ? 'Sending...' : 'Send Reply'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          {auditLogs.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              No activity recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {auditLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-sm">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {log.performed_by_profile?.full_name || log.performed_by_profile?.email}
                      </span>
                      <span className="text-muted-foreground">
                        {log.action_type.replace('_', ' ')}
                      </span>
                      {log.previous_value && log.new_value && (
                        <span className="text-muted-foreground">
                          from "{log.previous_value}" to "{log.new_value}"
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(log.performed_at), 'MMM dd, yyyy HH:mm')}
                    </div>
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