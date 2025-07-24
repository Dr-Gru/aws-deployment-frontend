import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LiveSessionCard } from './LiveSessionCard';
import { LiveSessionForm } from './LiveSessionForm';
import { useLiveShoppingSessions, CreateLiveSessionData, LiveShoppingSession } from '@/hooks/useLiveShoppingSessions';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Video } from 'lucide-react';

interface LiveSessionListProps {
  showCreateButton?: boolean;
  filterByOwner?: boolean;
  showLiveOnly?: boolean;
}

export const LiveSessionList = ({ 
  showCreateButton = false, 
  filterByOwner = false,
  showLiveOnly = false 
}: LiveSessionListProps) => {
  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] = useState<LiveShoppingSession | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { 
    sessions, 
    loading, 
    fetchSessions, 
    createSession, 
    updateSession,
    updateSessionStatus,
    deleteSession 
  } = useLiveShoppingSessions();
  
  const { user } = useAuth();

  useEffect(() => {
    if (showLiveOnly) {
      fetchSessions(undefined, 'live');
    } else if (filterByOwner && user) {
      fetchSessions(user.id);
    } else {
      fetchSessions();
    }
  }, [fetchSessions, filterByOwner, user, showLiveOnly]);

  const handleCreateSession = async (data: CreateLiveSessionData) => {
    setIsSubmitting(true);
    try {
      const success = await createSession(data);
      if (success) {
        setShowForm(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateSession = async (data: CreateLiveSessionData) => {
    if (!editingSession) return;
    
    setIsSubmitting(true);
    try {
      const success = await updateSession(editingSession.id, data);
      if (success) {
        setEditingSession(null);
        setShowForm(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartSession = async (session: LiveShoppingSession) => {
    // In a real implementation, this would integrate with a streaming service
    const streamUrl = `https://stream.example.com/live/${session.id}`;
    await updateSessionStatus(session.id, 'live', streamUrl);
  };

  const handleEndSession = async (session: LiveShoppingSession) => {
    await updateSessionStatus(session.id, 'ended');
  };

  const handleEditSession = (session: LiveShoppingSession) => {
    setEditingSession(session);
    setShowForm(true);
  };

  const handleDeleteSession = async (session: LiveShoppingSession) => {
    if (confirm('Are you sure you want to delete this live session?')) {
      await deleteSession(session.id);
    }
  };

  const handleJoinSession = (session: LiveShoppingSession) => {
    // In a real implementation, this would navigate to the live stream viewer
    if (session.stream_url) {
      window.open(session.stream_url, '_blank');
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingSession(null);
  };

  if (showForm) {
    return (
      <LiveSessionForm
        session={editingSession || undefined}
        onSubmit={editingSession ? handleUpdateSession : handleCreateSession}
        onCancel={handleCancelForm}
        isLoading={isSubmitting}
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const liveSessions = sessions.filter(s => s.status === 'live');
  const scheduledSessions = sessions.filter(s => s.status === 'scheduled');
  const endedSessions = sessions.filter(s => s.status === 'ended');

  if (showLiveOnly) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold">Live Now</h3>
            <Badge variant="secondary">{liveSessions.length}</Badge>
          </div>
        </div>
        
        {liveSessions.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No live sessions at the moment</p>
              <p className="text-sm text-muted-foreground">Check back later for live shopping events!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {liveSessions.map((session) => (
              <LiveSessionCard
                key={session.id}
                session={session}
                onJoin={handleJoinSession}
                isOwner={user?.id === session.retailer_id}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {filterByOwner ? 'My Live Sessions' : 'Live Shopping Sessions'}
        </h3>
        {showCreateButton && (
          <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Session
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {filterByOwner ? 'No live sessions created yet' : 'No live sessions available'}
            </p>
            {showCreateButton && (
              <Button onClick={() => setShowForm(true)} className="mt-4">
                Create Your First Session
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="live" className="space-y-4">
          <TabsList>
            <TabsTrigger value="live" className="flex items-center gap-2">
              Live
              {liveSessions.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {liveSessions.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="scheduled">
              Scheduled ({scheduledSessions.length})
            </TabsTrigger>
            <TabsTrigger value="ended">
              Ended ({endedSessions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="space-y-4">
            {liveSessions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No live sessions currently</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {liveSessions.map((session) => (
                  <LiveSessionCard
                    key={session.id}
                    session={session}
                    onEnd={handleEndSession}
                    onJoin={handleJoinSession}
                    isOwner={user?.id === session.retailer_id}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="scheduled" className="space-y-4">
            {scheduledSessions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No scheduled sessions</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {scheduledSessions.map((session) => (
                  <LiveSessionCard
                    key={session.id}
                    session={session}
                    onStart={handleStartSession}
                    onEdit={handleEditSession}
                    onDelete={handleDeleteSession}
                    isOwner={user?.id === session.retailer_id}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ended" className="space-y-4">
            {endedSessions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No ended sessions</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {endedSessions.map((session) => (
                  <LiveSessionCard
                    key={session.id}
                    session={session}
                    onDelete={handleDeleteSession}
                    isOwner={user?.id === session.retailer_id}
                    showActions={user?.id === session.retailer_id}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};