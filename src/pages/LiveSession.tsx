import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AgoraVideoHost } from '@/components/live-shopping/AgoraVideoHost';
import { AgoraVideoViewer } from '@/components/live-shopping/AgoraVideoViewer';
import { LiveSessionChat } from '@/components/live-shopping/LiveSessionChat';
import { LiveShoppingMiniCart } from '@/components/live-shopping/LiveShoppingMiniCart';
import { useLiveShoppingSessions } from '@/hooks/useLiveShoppingSessions';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, Clock, Users, MessageCircle, ShoppingCart } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function LiveSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const { sessions, fetchSessions } = useLiveShoppingSessions();
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  const [activeTab, setActiveTab] = useState('stream');
  const [participantRole, setParticipantRole] = useState<'viewer' | 'host'>('viewer');

  useEffect(() => {
    if (sessionId) {
      loadSession();
    }
  }, [sessionId]);

  const loadSession = async () => {
    setIsLoading(true);
    try {
      await fetchSessions();
      // This will be populated when sessions are fetched
    } catch (error) {
      console.error('Error loading session:', error);
      toast({
        title: "Error loading session",
        description: "Failed to load the live session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessions.length > 0 && sessionId) {
      const session = sessions.find(s => s.id === sessionId);
      setCurrentSession(session);
    }
  }, [sessions, sessionId]);

  if (!sessionId) {
    return <Navigate to="/live-shopping" replace />;
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-muted-foreground">Loading live session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentSession) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-8">
            <h2 className="text-xl font-semibold mb-2">Session Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The live session you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => window.history.back()}>
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isSessionOwner = currentSession ? user?.id === currentSession.retailer_id : false;
  const isLive = currentSession ? currentSession.status === 'live' : false;
  
  // Allow retailers to choose their role
  const canChooseRole = user?.role === 'retailer' || user?.role === 'vendor' || user?.role === 'manufacturer';
  const isHost = isSessionOwner || (canChooseRole && participantRole === 'host');

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-KE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          {/* Session Header */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h1 className="text-2xl font-bold">{currentSession.title}</h1>
                <p className="text-muted-foreground">{currentSession.description}</p>
              </div>
              <div className="flex items-center gap-2">
                {isLive && (
                  <Badge variant="destructive" className="animate-pulse">
                    LIVE
                  </Badge>
                )}
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {viewerCount} viewers
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{formatTime(currentSession.scheduled_start)}</span>
                </div>
                {currentSession.max_viewers && (
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>Max {currentSession.max_viewers} viewers</span>
                  </div>
                )}
              </div>
              
              {/* Role Selection for Business Users */}
              {canChooseRole && !isSessionOwner && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Join as:</span>
                  <Button
                    variant={participantRole === 'viewer' ? "default" : "outline"}
                    size="sm"
                    onClick={() => setParticipantRole('viewer')}
                  >
                    Viewer
                  </Button>
                  <Button
                    variant={participantRole === 'host' ? "default" : "outline"}
                    size="sm"
                    onClick={() => setParticipantRole('host')}
                  >
                    Co-Host
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Video and Chat Section */}
            <div className="lg:col-span-3 space-y-6">
              {/* Video Stream */}
              <div className="aspect-video">
                {isHost ? (
                  <AgoraVideoHost
                    sessionId={sessionId}
                    onViewerCountChange={setViewerCount}
                    onStreamStart={() => toast({
                      title: "Stream started",
                      description: "You are now live!",
                    })}
                    onStreamEnd={() => toast({
                      title: "Stream ended",
                      description: "Your live session has ended.",
                    })}
                  />
                ) : (
                  <AgoraVideoViewer
                    sessionId={sessionId}
                    onViewerCountChange={setViewerCount}
                    onJoinSession={() => toast({
                      title: "Joined session",
                      description: "You are now watching the live stream!",
                    })}
                    onLeaveSession={() => toast({
                      title: "Left session",
                      description: "You have left the live stream.",
                    })}
                  />
                )}
              </div>

              {/* Mobile Tabs for Chat and Products */}
              <div className="lg:hidden">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="chat" className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Chat
                    </TabsTrigger>
                    <TabsTrigger value="products" className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4" />
                      Products
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="chat" className="mt-4">
                    <div className="h-96">
                      <LiveSessionChat
                        sessionId={sessionId}
                        isHost={isHost}
                        chatMode={currentSession.chat_mode}
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="products" className="mt-4">
                    <div className="relative">
                      <LiveShoppingMiniCart
                        sessionId={sessionId}
                        className="relative inset-0 w-full"
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>

            {/* Sidebar - Desktop Only */}
            <div className="hidden lg:block space-y-6">
              {/* Chat */}
              <div className="h-96">
                <LiveSessionChat
                  sessionId={sessionId}
                  isHost={isHost}
                  chatMode={currentSession.chat_mode}
                />
              </div>

              {/* Session Info */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Session Info</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant={isLive ? "destructive" : "secondary"}>
                        {currentSession.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Scheduled:</span>
                      <span>{formatTime(currentSession.scheduled_start)}</span>
                    </div>
                    {currentSession.stream_start_time && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Started:</span>
                        <span>{formatTime(currentSession.stream_start_time)}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Desktop Mini Cart */}
          <div className="hidden lg:block">
            <LiveShoppingMiniCart sessionId={sessionId} />
          </div>
        </div>
      </div>
    </div>
  );
}