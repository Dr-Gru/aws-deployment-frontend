import React, { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Shield, Users, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ChatMessage {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  is_deleted: boolean;
  is_flagged: boolean;
  user_name?: string;
}

interface LiveSessionChatProps {
  sessionId: string;
  isHost?: boolean;
  chatMode?: 'open' | 'followers_only' | 'disabled';
  onModerationAction?: (action: string, messageId: string) => void;
}

// Simple profanity filter
const PROFANITY_WORDS = [
  'spam', 'scam', 'fake', 'fraud', // Add more as needed
];

const containsProfanity = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return PROFANITY_WORDS.some(word => lowerText.includes(word));
};

export const LiveSessionChat: React.FC<LiveSessionChatProps> = ({
  sessionId,
  isHost = false,
  chatMode = 'open',
  onModerationAction
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [participantCount, setParticipantCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch existing messages
    fetchMessages();

    // Set up real-time subscription for new messages
    const messageChannel = supabase
      .channel(`live_session_messages_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'live_session_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          setMessages(prev => [...prev, newMsg]);
          scrollToBottom();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'live_session_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          const updatedMsg = payload.new as ChatMessage;
          setMessages(prev => prev.map(msg => 
            msg.id === updatedMsg.id ? updatedMsg : msg
          ));
        }
      )
      .subscribe();

    // Track participants
    const participantChannel = supabase
      .channel(`live_session_participants_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_session_participants',
          filter: `session_id=eq.${sessionId}`
        },
        () => {
          fetchParticipantCount();
        }
      )
      .subscribe();

    fetchParticipantCount();

    return () => {
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(participantChannel);
    };
  }, [sessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('live_session_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;

      // Fetch user names separately to avoid join issues
      const userIds = [...new Set(data.map(msg => msg.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);

      const profileMap = profiles?.reduce((acc, profile) => {
        acc[profile.id] = profile.full_name || 'Anonymous';
        return acc;
      }, {} as Record<string, string>) || {};

      const messagesWithNames = data.map(msg => ({
        ...msg,
        user_name: profileMap[msg.user_id] || 'Anonymous'
      }));

      setMessages(messagesWithNames);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const fetchParticipantCount = async () => {
    try {
      const { count, error } = await supabase
        .from('live_session_participants')
        .select('*', { count: 'exact', head: true })
        .eq('session_id', sessionId)
        .eq('is_active', true);

      if (error) throw error;
      setParticipantCount(count || 0);
    } catch (error) {
      console.error('Error fetching participant count:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || isLoading) return;

    if (chatMode === 'disabled') {
      toast({
        title: "Chat disabled",
        description: "The host has disabled chat for this session.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Check for profanity
      const hasProfanity = containsProfanity(newMessage);
      
      // Insert message
      const { error } = await supabase
        .from('live_session_messages')
        .insert({
          session_id: sessionId,
          user_id: user.id,
          message: newMessage,
          is_flagged: hasProfanity
        });

      if (error) throw error;

      // Track analytics
      await supabase
        .from('live_session_analytics')
        .insert({
          session_id: sessionId,
          metric_type: 'chat_message',
          metric_value: 1
        });

      setNewMessage('');

      if (hasProfanity) {
        toast({
          title: "Message flagged",
          description: "Your message has been flagged for review.",
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Failed to send message",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const moderateMessage = async (messageId: string, action: 'delete' | 'flag') => {
    if (!isHost) return;

    try {
      const updates = action === 'delete' 
        ? { is_deleted: true }
        : { is_flagged: true };

      const { error } = await supabase
        .from('live_session_messages')
        .update(updates)
        .eq('id', messageId);

      if (error) throw error;

      onModerationAction?.(action, messageId);

      toast({
        title: `Message ${action}d`,
        description: `The message has been ${action}d successfully.`,
      });

    } catch (error) {
      console.error(`Error ${action}ing message:`, error);
      toast({
        title: `Failed to ${action} message`,
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Live Chat</h3>
            {chatMode === 'followers_only' && (
              <Badge variant="secondary" className="text-xs">
                Followers Only
              </Badge>
            )}
            {chatMode === 'disabled' && (
              <Badge variant="destructive" className="text-xs">
                Disabled
              </Badge>
            )}
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {participantCount}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-2 p-4 pt-0">
        {/* Messages */}
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-2 p-2 rounded-lg ${
                  message.is_deleted 
                    ? 'opacity-50 bg-muted' 
                    : message.is_flagged 
                    ? 'bg-yellow-50 border border-yellow-200' 
                    : 'bg-background'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm truncate">
                      {message.user_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(message.created_at).toLocaleTimeString()}
                    </span>
                    {message.is_flagged && (
                      <Badge variant="destructive" className="text-xs">
                        Flagged
                      </Badge>
                    )}
                  </div>
                  <p className={`text-sm ${message.is_deleted ? 'line-through' : ''}`}>
                    {message.is_deleted ? 'Message deleted' : message.message}
                  </p>
                </div>

                {/* Moderation controls for host */}
                {isHost && !message.is_deleted && message.user_id !== user?.id && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moderateMessage(message.id, 'delete')}
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moderateMessage(message.id, 'flag')}
                      className="h-6 w-6 p-0"
                    >
                      <Shield className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message input */}
        {chatMode !== 'disabled' && user && (
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !newMessage.trim()}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};