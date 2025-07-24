import { LiveSessionList } from '@/components/live-shopping/LiveSessionList';

export default function LiveShopping() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Live Shopping</h1>
          <p className="text-muted-foreground">
            Discover and join live shopping sessions from retailers around the world
          </p>
        </div>
        
        <LiveSessionList showLiveOnly />
      </div>
    </div>
  );
};