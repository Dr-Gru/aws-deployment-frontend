import React, { useEffect, useState, useRef } from 'react';
import AgoraRTC, { IAgoraRTCClient, IRemoteVideoTrack, IRemoteAudioTrack } from 'agora-rtc-sdk-ng';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Users } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AgoraVideoViewerProps {
  sessionId: string;
  onViewerCountChange?: (count: number) => void;
  onJoinSession?: () => void;
  onLeaveSession?: () => void;
}

export const AgoraVideoViewer: React.FC<AgoraVideoViewerProps> = ({
  sessionId,
  onViewerCountChange,
  onJoinSession,
  onLeaveSession
}) => {
  const { toast } = useToast();
  const [client, setClient] = useState<IAgoraRTCClient | null>(null);
  const [remoteVideoTrack, setRemoteVideoTrack] = useState<IRemoteVideoTrack | null>(null);
  const [remoteAudioTrack, setRemoteAudioTrack] = useState<IRemoteAudioTrack | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hostOnline, setHostOnline] = useState(false);
  
  const videoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Agora client
    const agoraClient = AgoraRTC.createClient({ mode: 'live', codec: 'vp8' });
    setClient(agoraClient);

    // Set client role to audience
    agoraClient.setClientRole('audience');

    // Listen for remote user events
    agoraClient.on('user-published', async (user, mediaType) => {
      console.log('User published:', user.uid, mediaType);
      
      // Subscribe to remote user
      await agoraClient.subscribe(user, mediaType);
      
      if (mediaType === 'video') {
        const videoTrack = user.videoTrack;
        setRemoteVideoTrack(videoTrack!);
        
        // Play remote video
        if (videoRef.current && videoTrack) {
          videoTrack.play(videoRef.current);
        }
        setHostOnline(true);
      }
      
      if (mediaType === 'audio') {
        const audioTrack = user.audioTrack;
        setRemoteAudioTrack(audioTrack!);
        
        // Play remote audio
        if (audioTrack) {
          audioTrack.play();
        }
      }
    });

    agoraClient.on('user-unpublished', (user, mediaType) => {
      console.log('User unpublished:', user.uid, mediaType);
      
      if (mediaType === 'video') {
        setRemoteVideoTrack(null);
        setHostOnline(false);
      }
      
      if (mediaType === 'audio') {
        setRemoteAudioTrack(null);
      }
    });

    agoraClient.on('user-joined', (user) => {
      console.log('User joined:', user.uid);
      setViewerCount(prev => prev + 1);
    });

    agoraClient.on('user-left', (user) => {
      console.log('User left:', user.uid);
      setViewerCount(prev => Math.max(0, prev - 1));
    });

    return () => {
      agoraClient.removeAllListeners();
      disconnect();
    };
  }, []);

  useEffect(() => {
    if (onViewerCountChange) {
      onViewerCountChange(viewerCount);
    }
  }, [viewerCount, onViewerCountChange]);

  const generateToken = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-agora-token', {
        body: { sessionId, role: 'viewer' }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating token:', error);
      throw error;
    }
  };

  const joinSession = async () => {
    if (!client) return;

    setIsLoading(true);
    try {
      // Generate Agora token
      const tokenData = await generateToken();
      
      // Join channel
      await client.join(tokenData.appId, tokenData.channelName, tokenData.token, tokenData.uid);

      setIsConnected(true);
      onJoinSession?.();

      // Track analytics
      await supabase
        .from('live_session_analytics')
        .insert({
          session_id: sessionId,
          metric_type: 'viewer_joined',
          metric_value: 1
        });

      toast({
        title: "Joined live session",
        description: "You are now watching the live stream!",
      });

    } catch (error) {
      console.error('Error joining session:', error);
      toast({
        title: "Failed to join session",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const leaveSession = async () => {
    setIsLoading(true);
    try {
      await disconnect();
      onLeaveSession?.();

      // Track analytics
      await supabase
        .from('live_session_analytics')
        .insert({
          session_id: sessionId,
          metric_type: 'viewer_left',
          metric_value: 1
        });

      toast({
        title: "Left live session",
        description: "You have left the live stream.",
      });

    } catch (error) {
      console.error('Error leaving session:', error);
      toast({
        title: "Error leaving session",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = async () => {
    try {
      // Clean up remote tracks
      if (remoteVideoTrack) {
        remoteVideoTrack.stop();
        setRemoteVideoTrack(null);
      }

      if (remoteAudioTrack) {
        remoteAudioTrack.stop();
        setRemoteAudioTrack(null);
      }

      // Leave channel
      if (client && isConnected) {
        await client.leave();
      }

      setIsConnected(false);
      setHostOnline(false);
    } catch (error) {
      console.error('Error during disconnect:', error);
    }
  };

  const toggleAudio = () => {
    if (remoteAudioTrack) {
      if (isAudioEnabled) {
        remoteAudioTrack.setVolume(0);
      } else {
        remoteAudioTrack.setVolume(100);
      }
      setIsAudioEnabled(!isAudioEnabled);
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Video Container */}
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
            <div ref={videoRef} className="w-full h-full" />
            
            {!isConnected && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                <div className="text-center space-y-2">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Click "Join Session" to watch the live stream</p>
                </div>
              </div>
            )}

            {isConnected && !hostOnline && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                <div className="text-center space-y-2">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Waiting for host to start streaming...</p>
                </div>
              </div>
            )}

            {/* Live indicator */}
            {isConnected && hostOnline && (
              <div className="absolute top-4 left-4">
                <Badge variant="destructive" className="animate-pulse">
                  LIVE
                </Badge>
              </div>
            )}

            {/* Viewer count */}
            {isConnected && (
              <div className="absolute top-4 right-4">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {viewerCount}
                </Badge>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isConnected && remoteAudioTrack && (
                <Button
                  variant={isAudioEnabled ? "default" : "destructive"}
                  size="sm"
                  onClick={toggleAudio}
                >
                  {isAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isConnected ? (
                <Button 
                  onClick={joinSession}
                  disabled={isLoading}
                  className="bg-primary hover:bg-primary/90"
                >
                  {isLoading ? 'Joining...' : 'Join Session'}
                </Button>
              ) : (
                <Button 
                  variant="outline"
                  onClick={leaveSession}
                  disabled={isLoading}
                >
                  {isLoading ? 'Leaving...' : 'Leave Session'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};