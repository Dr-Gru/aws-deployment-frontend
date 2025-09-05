import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Video, Zap, Clock, Users, Calendar } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useLiveShoppingSessions, CreateLiveSessionData } from '@/hooks/useLiveShoppingSessions';
import { useProducts } from '@/hooks/useProducts';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const LiveShoppingQuickStart = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createSession } = useLiveShoppingSessions();
  const { products } = useProducts();
  const [isCreating, setIsCreating] = useState(false);
  
  const [quickSession, setQuickSession] = useState({
    title: '',
    description: '',
    scheduled_start_time: '',
  });

  const handleQuickStart = async () => {
    if (!quickSession.title.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your live session",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      const sessionData: CreateLiveSessionData = {
        title: quickSession.title,
        description: quickSession.description || `Live shopping session by ${user?.email}`,
        scheduled_start: quickSession.scheduled_start_time || new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 minutes from now
        max_viewers: 100,
        product_ids: products.slice(0, 5).map(p => p.id), // Include first 5 products
      };

      const createdSession = await createSession(sessionData);
      if (createdSession) {
        toast({
          title: "Session created!",
          description: "Your live shopping session has been created successfully",
        });
        navigate(`/live-session/${createdSession.id}`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const goLiveNow = async () => {
    const title = `Live Session - ${new Date().toLocaleDateString()}`;
    setQuickSession({
      title,
      description: `Quick live shopping session started at ${new Date().toLocaleTimeString()}`,
      scheduled_start_time: new Date().toISOString(),
    });
    
    await handleQuickStart();
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Live Shopping Quick Start
        </CardTitle>
        <CardDescription>
          Start broadcasting immediately or schedule a session for later
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Quick Go Live */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-red-500" />
              <h4 className="font-medium">Go Live Now</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Start broadcasting immediately with your current products
            </p>
            <Button 
              onClick={goLiveNow}
              disabled={isCreating}
              className="w-full bg-red-500 hover:bg-red-600"
            >
              {isCreating ? 'Creating...' : 'Go Live Now'}
            </Button>
          </div>

          {/* Schedule Session */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              <h4 className="font-medium">Schedule Session</h4>
            </div>
            <div className="space-y-2">
              <div className="space-y-1">
                <Label htmlFor="title" className="text-xs">Session Title</Label>
                <Input
                  id="title"
                  placeholder="Enter session title..."
                  value={quickSession.title}
                  onChange={(e) => setQuickSession(prev => ({ ...prev, title: e.target.value }))}
                  className="h-8"
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="schedule-time" className="text-xs">Start Time</Label>
                <Input
                  id="schedule-time"
                  type="datetime-local"
                  value={quickSession.scheduled_start_time.slice(0, 16)}
                  onChange={(e) => setQuickSession(prev => ({ 
                    ...prev, 
                    scheduled_start_time: new Date(e.target.value).toISOString() 
                  }))}
                  className="h-8"
                />
              </div>
              
              <Button 
                onClick={handleQuickStart}
                disabled={isCreating || !quickSession.title.trim()}
                variant="outline"
                className="w-full"
              >
                {isCreating ? 'Creating...' : 'Schedule Session'}
              </Button>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="pt-4 border-t">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <Users className="h-5 w-5 mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Interactive Chat</p>
            </div>
            <div className="space-y-1">
              <Video className="h-5 w-5 mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground">HD Video Quality</p>
            </div>
            <div className="space-y-1">
              <Zap className="h-5 w-5 mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Real-time Sales</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};