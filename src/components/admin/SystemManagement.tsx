import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Ticket, UserCog, Calendar, TrendingUp, Settings, Ban, Shield, Trash2 } from 'lucide-react';
import AnalyticsDashboard from './AnalyticsDashboard';
import CommissionSettings from './CommissionSettings';
import RealtimeNotifications from './RealtimeNotifications';
import { BusinessSuspensionManager } from './BusinessSuspensionManager';
import { TicketManagement } from './TicketManagement';
import { StaffManagement } from './StaffManagement';
import AuditLogDashboard from './AuditLogDashboard';
import PartnerDeletionManager from './PartnerDeletionManager';

const SystemManagement = () => {
  const [activeSection, setActiveSection] = useState('tickets');

  const sections = [
    { id: 'tickets', name: 'Ticket Management', icon: Ticket },
    { id: 'staff', name: 'Staff Management', icon: UserCog },
    { id: 'audit', name: 'Audit Logs', icon: Shield },
    { id: 'partner-deletion', name: 'Partner Deletion', icon: Trash2 },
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
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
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

        {activeSection === 'tickets' && <TicketManagement />}
        {activeSection === 'staff' && <StaffManagement />}
        {activeSection === 'audit' && <AuditLogDashboard />}
        {activeSection === 'partner-deletion' && <PartnerDeletionManager />}
        {activeSection === 'analytics' && <AnalyticsDashboard />}
        {activeSection === 'commission' && <CommissionSettings />}
        {activeSection === 'suspension' && <BusinessSuspensionManager />}
        {activeSection === 'realtime' && <RealtimeNotifications />}
      </Tabs>
    </div>
  );
};

export default SystemManagement;