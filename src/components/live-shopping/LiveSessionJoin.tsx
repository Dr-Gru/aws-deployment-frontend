import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AgoraVideoHost } from './AgoraVideoHost';
import { AgoraVideoViewer } from './AgoraVideoViewer';
import { LiveSessionChat } from './LiveSessionChat';
import { LiveShoppingMiniCart } from './LiveShoppingMiniCart';
import { useLiveShoppingSessions } from '@/hooks/useLiveShoppingSessions';
import { useLiveSessionParticipants } from './LiveSessionParticipantManager';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Video, Users, ShoppingCart, MessageCircle } from 'lucide-react';

export const LiveSessionJoin = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isParticipant, setIsParticipant] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  
  const { sessions, fetchSessions } = useLiveShoppingSessions();
  const { joinSession, leaveSession } = useLiveSessionParticipants();

  useEffect(() => {
    if (sessionId) {
      loadSession();
    }
  }, [sessionId]);

  const loadSession = async () => {
    if (!sessionId) return;

    try {
      await fetchSessions();
      // Get sessions from state after fetch
      const foundSession = sessions.find(s => s.id === sessionId);
      
      if (!foundSession) {
        toast({
          title: "Session not found",
          description: "The live session you're looking for doesn't exist",
          variant: "destructive",
        });
        navigate('/live-shopping');
        return;
      }

      setSession(foundSession);
      
      // If user is logged in, try to join as participant
      if (user) {
        const role = user.id === foundSession.retailer_id ? 'host' : 'viewer';
        const success = await joinSession(sessionId, role);
        setIsParticipant(success);
      }
    } catch (error) {
      console.error('Error loading session:', error);
      toast({
        title: "Error",
        description: "Failed to load live session",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveSession = async () => {
    if (sessionId && user) {
      await leaveSession(sessionId);
      setIsParticipant(false);
      navigate('/live-shopping');
    }
  };

  const handleViewerCountChange = (count: number) => {
    setViewerCount(count);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-96 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Session Not Found</h1>
          <p className="text-muted-foreground mb-4">
            The live session you're looking for doesn't exist or has ended.
          </p>
          <Button onClick={() => navigate('/live-shopping')}>
            Back to Live Shopping
          </Button>
        </div>
      </div>
    );
  }

  const isHost = user?.id === session.retailer_id;
  const isLive = session.status === 'live';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{session.title}</h1>
              {isLive && (
                <Badge variant="destructive" className="animate-pulse">
                  <Video className="h-3 w-3 mr-1" />
                  LIVE
                </Badge>
              )}
              {session.status === 'scheduled' && (
                <Badge variant="secondary">Scheduled</Badge>
              )}
            </div>
            <p className="text-muted-foreground">{session.description}</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {viewerCount} viewers
              </div>
              {isHost && <Badge variant="outline">Host</Badge>}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleLeaveSession}>
              Leave Session
            </Button>
            <Button onClick={() => navigate('/live-shopping')}>
              Back to Sessions
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Video Stream */}
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardContent className="p-0">
                {isHost ? (
                  <AgoraVideoHost
                    sessionId={sessionId!}
                    onViewerCountChange={handleViewerCountChange}
                    onStreamStart={() => {
                      toast({
                        title: "Stream Started",
                        description: "You are now live!",
                      });
                    }}
                    onStreamEnd={() => {
                      toast({
                        title: "Stream Ended",
                        description: "Your live session has ended",
                      });
                    }}
                  />
                ) : (
                  <AgoraVideoViewer
                    sessionId={sessionId!}
                    onViewerCountChange={handleViewerCountChange}
                    onJoinSession={() => setIsParticipant(true)}
                    onLeaveSession={() => setIsParticipant(false)}
                  />
                )}
              </CardContent>
            </Card>

            {/* Session Info */}
            {session.product_ids && session.product_ids.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Featured Products
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {session.product_ids.length} products featured in this session
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Chat */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Live Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <LiveSessionChat sessionId={sessionId!} />
              </CardContent>
            </Card>

            {/* Mini Cart */}
            {isLive && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Quick Purchase
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <LiveShoppingMiniCart sessionId={sessionId!} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};