import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Play, Users, Calendar, ChevronRight } from 'lucide-react';
import { useLiveShoppingSessions } from '@/hooks/useLiveShoppingSessions';
import { Link } from 'react-router-dom';

export const LiveShoppingSection = () => {
  const { sessions } = useLiveShoppingSessions();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeSessions = sessions.filter(session => 
    session.status === 'live' || session.status === 'scheduled'
  ).slice(0, 3);

  const getSessionStatus = (session: any) => {
    const now = currentTime;
    const scheduledStart = new Date(session.scheduled_start);
    
    if (session.status === 'live') {
      return { label: 'LIVE NOW', variant: 'destructive' as const, isLive: true };
    }
    
    if (scheduledStart > now) {
      const timeUntil = scheduledStart.getTime() - now.getTime();
      const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
      const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hoursUntil < 1) {
        return { 
          label: `Starting in ${minutesUntil}m`, 
          variant: 'default' as const, 
          isLive: false 
        };
      }
      return { 
        label: `Starting in ${hoursUntil}h ${minutesUntil}m`, 
        variant: 'secondary' as const, 
        isLive: false 
      };
    }
    
    return { label: 'Scheduled', variant: 'outline' as const, isLive: false };
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (activeSessions.length === 0) {
    return (
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500/10 to-pink-500/10 p-8 md:p-12">
        <div className="relative z-10 text-center space-y-4">
          <div className="inline-flex items-center space-x-2 bg-red-100 text-red-600 px-4 py-2 rounded-full text-sm font-medium">
            <Play className="h-4 w-4" />
            <span>Live Shopping</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold">Join Live Shopping Sessions</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Watch live product demonstrations, ask questions in real-time, and shop directly from the stream
          </p>
          <Button size="lg" asChild>
            <Link to="/live-shopping">
              Browse All Sessions
              <ChevronRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-20 h-20 bg-red-500 rounded-full animate-pulse" />
          <div className="absolute bottom-10 left-10 w-16 h-16 bg-pink-500 rounded-full animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/2 w-12 h-12 bg-purple-500 rounded-full animate-pulse delay-500" />
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-16 bg-gradient-to-br from-pink-50/50 via-purple-50/30 to-indigo-50/50 dark:from-pink-950/20 dark:via-purple-950/20 dark:to-indigo-950/20">
      <div className="container mx-auto px-4 space-y-6">
        <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="inline-flex items-center space-x-2 bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span>Live Shopping</span>
            </div>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold">Live Shopping Sessions</h2>
          <p className="text-muted-foreground">Watch, interact, and shop in real-time</p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to="/live-shopping">
            View All
            <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {activeSessions.map((session) => {
          const status = getSessionStatus(session);
          
          return (
            <Card key={session.id} className="group cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="aspect-video relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-pink-600" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white space-y-2">
                    {status.isLive ? (
                      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                        <Play className="h-8 w-8 fill-current" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                        <Calendar className="h-8 w-8" />
                      </div>
                    )}
                    <Badge 
                      variant={status.variant}
                      className="animate-pulse"
                    >
                      {status.label}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-4">
                <h3 className="font-semibold text-base mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                  {session.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {session.description || 'Join us for an exciting live shopping experience with amazing deals and exclusive products!'}
                </p>
                
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatTime(session.scheduled_start)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="h-3 w-3" />
                    <span>245 viewers</span>
                  </div>
                </div>
                
                <Button 
                  size="sm" 
                  className="w-full" 
                  variant={status.isLive ? "default" : "outline"}
                  asChild
                >
                  <Link to={`/live-shopping/${session.id}`}>
                    {status.isLive ? 'Join Live Stream' : 'Set Reminder'}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      </div>
    </section>
  );
};