import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AppointmentCard } from "./AppointmentCard";
import { useAppointments, Appointment } from "@/hooks/useAppointments";
import { useAuth } from "@/contexts/AuthContext";
import { Search, Filter } from "lucide-react";

interface AppointmentListProps {
  userRole?: 'client' | 'vendor';
  showTitle?: boolean;
}

export const AppointmentList = ({ userRole = 'client', showTitle = true }: AppointmentListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  
  const { appointments, loading, fetchAppointments, updateAppointmentStatus } = useAppointments();
  const { user, userProfile } = useAuth();

  useEffect(() => {
    if (user) {
      fetchAppointments(user.id, userRole);
    }
  }, [user, userRole, fetchAppointments]);

  useEffect(() => {
    let filtered = [...appointments];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(appointment => 
        appointment.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    // Filter by search term (notes, amount, etc.)
    if (searchTerm) {
      filtered = filtered.filter(appointment =>
        appointment.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.total_amount.toString().includes(searchTerm) ||
        appointment.currency.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by date (most recent first)
    filtered.sort((a, b) => 
      new Date(b.appointment_date).getTime() - new Date(a.appointment_date).getTime()
    );

    setFilteredAppointments(filtered);
  }, [appointments, searchTerm, statusFilter]);

  const handleStatusChange = async (id: string, status: string) => {
    await updateAppointmentStatus(id, status as 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected');
    // Refresh the list
    if (user) {
      fetchAppointments(user.id, userRole);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {showTitle && (
        <div>
          <h2 className="text-2xl font-bold">My Appointments</h2>
          <p className="text-muted-foreground">
            {userRole === 'vendor' ? 'Manage your client appointments' : 'View and manage your bookings'}
          </p>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search appointments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <Filter className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">
                  {appointments.length === 0 
                    ? "No appointments found" 
                    : "No appointments match your filters"
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onStatusChange={handleStatusChange}
              userRole={userRole}
            />
          ))
        )}
      </div>
    </div>
  );
};