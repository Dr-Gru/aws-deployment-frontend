import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreditCard, Users, Package, Calendar, TrendingUp, Settings, Ban } from 'lucide-react';
import UserManagement from './UserManagement';
import BusinessVerification from './BusinessVerification';

import AnalyticsDashboard from './AnalyticsDashboard';
import CommissionSettings from './CommissionSettings';
import RealtimeNotifications from './RealtimeNotifications';
import { BusinessSuspensionManager } from './BusinessSuspensionManager';
import { CMSDashboard } from './CMSDashboard';

const SystemManagement = () => {
  const [activeSection, setActiveSection] = useState('users');

  const sections = [
    { id: 'users', name: 'User Management', icon: Users },
    { id: 'business', name: 'Business Verification', icon: Package },
    { id: 'cms', name: 'Content Management', icon: CreditCard },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp },
    { id: 'commission', name: 'Commission Settings', icon: Settings },
    { id: 'suspension', name: 'Business Suspension', icon: Ban },
    { id: 'realtime', name: 'Realtime Updates', icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">System Management</h1>
        <p className="text-muted-foreground">
          Comprehensive admin controls for platform management
        </p>
      </div>

      <Tabs value={activeSection} onValueChange={setActiveSection} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <TabsTrigger key={section.id} value={section.id} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                <span className="hidden lg:inline">{section.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {activeSection === 'users' && <UserManagement />}
        {activeSection === 'business' && <BusinessVerification />}
        {activeSection === 'cms' && <CMSDashboard />}
        {activeSection === 'analytics' && <AnalyticsDashboard />}
        {activeSection === 'commission' && <CommissionSettings />}
        {activeSection === 'suspension' && <BusinessSuspensionManager />}
        {activeSection === 'realtime' && <RealtimeNotifications />}
      </Tabs>
    </div>
  );
};

export default SystemManagement;