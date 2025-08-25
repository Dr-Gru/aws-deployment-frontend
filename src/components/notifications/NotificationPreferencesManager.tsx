import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { useState } from "react";
import { 
  Mail, 
  MessageSquare, 
  Bell, 
  TestTube, 
  CheckCircle, 
  XCircle,
  Clock,
  Settings
} from "lucide-react";

export const NotificationPreferencesManager = () => {
  const {
    preferences,
    notificationLogs,
    loading,
    updatePreferences,
    testNotification
  } = useNotificationPreferences();

  const [testingChannel, setTestingChannel] = useState<string | null>(null);

  const handlePreferenceUpdate = async (key: string, value: boolean) => {
    if (!preferences) return;

    const updates = { [key]: value };
    await updatePreferences(updates);
  };

  const handleNotificationTypeUpdate = async (type: string, value: boolean) => {
    if (!preferences) return;

    const updatedTypes = {
      ...preferences.notification_types,
      [type]: value
    };

    await updatePreferences({
      notification_types: updatedTypes
    });
  };

  const handleTestNotification = async (channel: 'email' | 'whatsapp' | 'push') => {
    setTestingChannel(channel);
    try {
      await testNotification(channel);
    } finally {
      setTestingChannel(null);
    }
  };

  const getStatusIcon = (log: any) => {
    if (log.sent_at) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    } else if (log.failed_at) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    } else {
      return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  if (!preferences) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-48">
          <div className="text-center">
            <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">Loading notification preferences...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="preferences" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="logs">Notification History</TabsTrigger>
        </TabsList>

        <TabsContent value="preferences" className="mt-6">
          <div className="grid gap-6">
            {/* Notification Channels */}
            <Card>
              <CardHeader>
                <CardTitle>Notification Channels</CardTitle>
                <CardDescription>
                  Choose how you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Email Notifications */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label htmlFor="email-notifications" className="text-base font-medium">
                        Email Notifications
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via email
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="email-notifications"
                      checked={preferences.email_notifications}
                      onCheckedChange={(checked) => handlePreferenceUpdate('email_notifications', checked)}
                      disabled={loading}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestNotification('email')}
                      disabled={!preferences.email_notifications || testingChannel === 'email'}
                    >
                      {testingChannel === 'email' ? (
                        <TestTube className="h-4 w-4 animate-spin" />
                      ) : (
                        <TestTube className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* WhatsApp Notifications */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label htmlFor="whatsapp-notifications" className="text-base font-medium">
                        WhatsApp Notifications
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via WhatsApp (coming soon)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="whatsapp-notifications"
                      checked={preferences.whatsapp_notifications}
                      onCheckedChange={(checked) => handlePreferenceUpdate('whatsapp_notifications', checked)}
                      disabled={true} // Disabled for now
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={true} // Disabled for now
                    >
                      <TestTube className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Push Notifications */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label htmlFor="push-notifications" className="text-base font-medium">
                        Push Notifications
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Receive browser push notifications
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="push-notifications"
                      checked={preferences.push_notifications}
                      onCheckedChange={(checked) => handlePreferenceUpdate('push_notifications', checked)}
                      disabled={loading}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestNotification('push')}
                      disabled={!preferences.push_notifications || testingChannel === 'push'}
                    >
                      {testingChannel === 'push' ? (
                        <TestTube className="h-4 w-4 animate-spin" />
                      ) : (
                        <TestTube className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notification Types */}
            <Card>
              <CardHeader>
                <CardTitle>Notification Types</CardTitle>
                <CardDescription>
                  Choose which types of notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(preferences.notification_types).map(([type, enabled]) => (
                  <div key={type} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={`notification-${type}`} className="text-base font-medium capitalize">
                        {type} Notifications
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {type === 'orders' && 'New orders, order updates, and completions'}
                        {type === 'payments' && 'Payment confirmations, payouts, and financial updates'}
                        {type === 'disputes' && 'Dispute notifications and resolutions'}
                        {type === 'bookings' && 'Appointment bookings and schedule changes'}
                      </p>
                    </div>
                    <Switch
                      id={`notification-${type}`}
                      checked={enabled}
                      onCheckedChange={(checked) => handleNotificationTypeUpdate(type, checked)}
                      disabled={loading}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification History</CardTitle>
              <CardDescription>
                View your recent notifications and their delivery status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notificationLogs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No notifications yet</p>
                  </div>
                ) : (
                  notificationLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(log)}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{log.type.replace('_', ' ')}</p>
                            <Badge variant="outline">{log.channel}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {new Date(log.created_at).toLocaleDateString()} at {new Date(log.created_at).toLocaleTimeString()}
                          </p>
                          {log.error_message && (
                            <p className="text-sm text-red-600">{log.error_message}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {log.sent_at && (
                          <Badge variant="default">Delivered</Badge>
                        )}
                        {log.failed_at && (
                          <Badge variant="destructive">Failed</Badge>
                        )}
                        {!log.sent_at && !log.failed_at && (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};