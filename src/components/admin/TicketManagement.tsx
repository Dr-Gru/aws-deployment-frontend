import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Search, Filter } from 'lucide-react';
import { useTickets } from '@/hooks/useTickets';
import { useStaffAssignments } from '@/hooks/useStaffAssignments';
import { TicketCard } from '@/components/tickets/TicketCard';
import { CreateTicketModal } from '@/components/tickets/CreateTicketModal';
import { useToast } from '@/components/ui/use-toast';

export const TicketManagement = () => {
  const { tickets, categories, loading, getTicketStats } = useTickets();
  const { assignments } = useStaffAssignments();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('all');

  const stats = getTicketStats();

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'open') return matchesSearch && ticket.status === 'open';
    if (activeTab === 'in_progress') return matchesSearch && ticket.status === 'in_progress';
    if (activeTab === 'resolved') return matchesSearch && ticket.status === 'resolved';
    
    return matchesSearch;
  });

  const handleStatusChange = async (ticketId: string, status: any) => {
    // Simulated status update
    toast({
      title: "Success",
      description: "Ticket status updated successfully",
    });
  };

  const handleAssignTicket = (ticket: any) => {
    setSelectedTicket(ticket);
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (staffId: string) => {
    if (!selectedTicket) return;
    
    // Simulated assignment
    setShowAssignModal(false);
    setSelectedTicket(null);
    toast({
      title: "Success",
      description: "Ticket assigned successfully",
    });
  };

  const activeStaff = assignments.filter(a => a.is_active && (a.role === 'support' || a.role === 'business_dev'));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Ticket Management</h2>
          <p className="text-muted-foreground">Manage support tickets and customer inquiries</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Ticket
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg border p-4">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-sm text-muted-foreground">Total Tickets</div>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <div className="text-2xl font-bold text-green-600">{stats.open}</div>
          <div className="text-sm text-muted-foreground">Open</div>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <div className="text-2xl font-bold text-blue-600">{stats.in_progress}</div>
          <div className="text-sm text-muted-foreground">In Progress</div>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <div className="text-2xl font-bold text-orange-600">{stats.high_priority}</div>
          <div className="text-sm text-muted-foreground">High Priority</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Tickets Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
          <TabsTrigger value="open">Open ({stats.open})</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress ({stats.in_progress})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({stats.resolved})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {loading ? (
            <div className="text-center py-8">Loading tickets...</div>
          ) : filteredTickets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No tickets found matching your criteria
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredTickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  compact
                  onStatusChange={handleStatusChange}
                  onAssign={handleAssignTicket}
                  showActions
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <CreateTicketModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        categories={categories}
      />

      {/* Assign Ticket Modal */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Ticket</DialogTitle>
            <DialogDescription>
              Assign this ticket to a staff member for handling
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedTicket && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium">{selectedTicket.title}</h4>
                <p className="text-sm text-muted-foreground">#{selectedTicket.ticket_number}</p>
              </div>
            )}
            
            <div className="space-y-2">
              <Label>Assign to Staff Member</Label>
              <Select onValueChange={handleAssignSubmit}>
                <SelectTrigger>
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {activeStaff.map((staff) => (
                    <SelectItem key={staff.id} value={staff.user_id}>
                      <div className="flex items-center gap-2">
                        <span>{staff.user_profile?.full_name || staff.user_profile?.email}</span>
                        <span className="text-xs text-muted-foreground">
                          ({staff.role})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};