import React, { useEffect, useState, useRef } from 'react';
import AgoraRTC, { IAgoraRTCClient, ICameraVideoTrack, IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Video, VideoOff, Mic, MicOff, Users, Settings } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AgoraVideoHostProps {
  sessionId: string;
  onViewerCountChange?: (count: number) => void;
  onStreamStart?: () => void;
  onStreamEnd?: () => void;
}

export const AgoraVideoHost: React.FC<AgoraVideoHostProps> = ({
  sessionId,
  onViewerCountChange,
  onStreamStart,
  onStreamEnd
}) => {
  const { toast } = useToast();
  const [client, setClient] = useState<IAgoraRTCClient | null>(null);
  const [localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  const videoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Agora client
    const agoraClient = AgoraRTC.createClient({ mode: 'live', codec: 'vp8' });
    setClient(agoraClient);

    // Set client role to host
    agoraClient.setClientRole('host');

    // Listen for user events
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
        body: { sessionId, role: 'host' }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating token:', error);
      throw error;
    }
  };

  const startStream = async () => {
    if (!client) return;

    setIsLoading(true);
    try {
      // Generate Agora token
      const tokenData = await generateToken();
      
      // Join channel
      await client.join(tokenData.appId, tokenData.channelName, tokenData.token, tokenData.uid);

      // Create local tracks
      const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      
      setLocalAudioTrack(audioTrack);
      setLocalVideoTrack(videoTrack);

      // Play local video
      if (videoRef.current) {
        videoTrack.play(videoRef.current);
      }

      // Publish tracks
      await client.publish([audioTrack, videoTrack]);

      setIsConnected(true);
      onStreamStart?.();

      // Update session status to live
      await supabase
        .from('live_shopping_sessions')
        .update({ 
          status: 'live',
          stream_start_time: new Date().toISOString()
        })
        .eq('id', sessionId);

      toast({
        title: "Live stream started",
        description: "You are now broadcasting live!",
      });

    } catch (error) {
      console.error('Error starting stream:', error);
      toast({
        title: "Failed to start stream",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const endStream = async () => {
    setIsLoading(true);
    try {
      await disconnect();
      onStreamEnd?.();

      // Update session status to ended
      await supabase
        .from('live_shopping_sessions')
        .update({ 
          status: 'ended',
          stream_end_time: new Date().toISOString()
        })
        .eq('id', sessionId);

      toast({
        title: "Live stream ended",
        description: "Your broadcast has ended successfully.",
      });

    } catch (error) {
      console.error('Error ending stream:', error);
      toast({
        title: "Error ending stream",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = async () => {
    try {
      // Stop and close local tracks
      if (localVideoTrack) {
        localVideoTrack.stop();
        localVideoTrack.close();
        setLocalVideoTrack(null);
      }

      if (localAudioTrack) {
        localAudioTrack.stop();
        localAudioTrack.close();
        setLocalAudioTrack(null);
      }

      // Leave channel
      if (client && isConnected) {
        await client.leave();
      }

      setIsConnected(false);
    } catch (error) {
      console.error('Error during disconnect:', error);
    }
  };

  const toggleVideo = async () => {
    if (localVideoTrack) {
      await localVideoTrack.setEnabled(!isVideoEnabled);
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  const toggleAudio = async () => {
    if (localAudioTrack) {
      await localAudioTrack.setEnabled(!isAudioEnabled);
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
                  <Video className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Click "Start Stream" to begin broadcasting</p>
                </div>
              </div>
            )}

            {/* Live indicator */}
            {isConnected && (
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
              {isConnected && (
                <>
                  <Button
                    variant={isVideoEnabled ? "default" : "destructive"}
                    size="sm"
                    onClick={toggleVideo}
                  >
                    {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  </Button>
                  
                  <Button
                    variant={isAudioEnabled ? "default" : "destructive"}
                    size="sm"
                    onClick={toggleAudio}
                  >
                    {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isConnected ? (
                <Button 
                  onClick={startStream}
                  disabled={isLoading}
                  className="bg-primary hover:bg-primary/90"
                >
                  {isLoading ? 'Starting...' : 'Start Stream'}
                </Button>
              ) : (
                <Button 
                  variant="destructive"
                  onClick={endStream}
                  disabled={isLoading}
                >
                  {isLoading ? 'Ending...' : 'End Stream'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};