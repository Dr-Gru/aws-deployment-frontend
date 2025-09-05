import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LiveSessionList } from '@/components/live-shopping/LiveSessionList';
import { Video, Plus, Calendar, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLiveShoppingSessions } from '@/hooks/useLiveShoppingSessions';
import { useNavigate } from 'react-router-dom';

export const LiveShoppingManager = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { sessions, loading, fetchSessions } = useLiveShoppingSessions();
  
  useEffect(() => {
    if (user) {
      fetchSessions(user.id);
    }
  }, [user, fetchSessions]);
  
  // Filter sessions by current user (retailer)
  const mySessions = sessions.filter(session => session.retailer_id === user?.id);
  const liveSessions = mySessions.filter(s => s.status === 'live');
  const scheduledSessions = mySessions.filter(s => s.status === 'scheduled');
  
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="h-8 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Live Shopping Management</h2>
          <p className="text-muted-foreground">Create and manage your live shopping sessions</p>
        </div>
        <Button onClick={() => navigate('/live-shopping')} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create New Session
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Live Now</CardTitle>
            <Video className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{liveSessions.length}</div>
            <p className="text-xs text-muted-foreground">
              {liveSessions.length === 1 ? 'Active session' : 'Active sessions'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{scheduledSessions.length}</div>
            <p className="text-xs text-muted-foreground">
              {scheduledSessions.length === 1 ? 'Upcoming session' : 'Upcoming sessions'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{mySessions.length}</div>
            <p className="text-xs text-muted-foreground">All time sessions</p>
          </CardContent>
        </Card>
      </div>

      {/* Live Sessions List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            My Live Shopping Sessions
          </CardTitle>
          <CardDescription>
            Manage your live shopping sessions, start broadcasts, and engage with customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LiveSessionList 
            showCreateButton={true}
            filterByOwner={true}
          />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common live shopping tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex-col"
              onClick={() => navigate('/live-shopping')}
            >
              <Plus className="h-6 w-6 mb-2" />
              Create Session
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col"
              onClick={() => navigate('/live-shopping')}
            >
              <Calendar className="h-6 w-6 mb-2" />
              Schedule Session
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col"
              onClick={() => navigate('/products')}
            >
              <Users className="h-6 w-6 mb-2" />
              Manage Products
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col"
              onClick={() => navigate('/analytics')}
            >
              <Video className="h-6 w-6 mb-2" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};