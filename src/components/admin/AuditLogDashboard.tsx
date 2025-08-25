import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Filter, Search, AlertTriangle, Shield, Info, Eye } from 'lucide-react';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

const AuditLogDashboard = () => {
  const { logs, loading, filters, setFilters, exportAuditLogs } = useAuditLogs();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'warning': return 'secondary';
      case 'security': return 'destructive';
      default: return 'default';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return AlertTriangle;
      case 'security': return Shield;
      default: return Info;
    }
  };

  const filteredLogs = logs.filter(log => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      log.action_description?.toLowerCase().includes(searchLower) ||
      log.admin_profile?.email?.toLowerCase().includes(searchLower) ||
      log.target_profile?.email?.toLowerCase().includes(searchLower) ||
      log.ip_address?.includes(searchTerm) ||
      log.action_type?.toLowerCase().includes(searchLower)
    );
  });

  const categoryStats = {
    user_management: logs.filter(l => l.action_category === 'user_management').length,
    business_operations: logs.filter(l => l.action_category === 'business_operations').length,
    system_config: logs.filter(l => l.action_category === 'system_config').length,
    security: logs.filter(l => l.severity_level === 'security').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Audit Log Dashboard</h2>
          <p className="text-muted-foreground">
            Comprehensive tracking of all administrative actions and system events
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => exportAuditLogs('csv')} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={() => exportAuditLogs('json')} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Management</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoryStats.user_management}</div>
            <p className="text-xs text-muted-foreground">Actions performed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Business Operations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoryStats.business_operations}</div>
            <p className="text-xs text-muted-foreground">Critical actions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Config</CardTitle>
            <Info className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoryStats.system_config}</div>
            <p className="text-xs text-muted-foreground">Configuration changes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Events</CardTitle>
            <Shield className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{categoryStats.security}</div>
            <p className="text-xs text-muted-foreground">Security-related actions</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filters.category} onValueChange={(value) => setFilters({...filters, category: value || undefined})}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                <SelectItem value="user_management">User Management</SelectItem>
                <SelectItem value="business_operations">Business Operations</SelectItem>
                <SelectItem value="system_config">System Config</SelectItem>
                <SelectItem value="auth">Authentication</SelectItem>
                <SelectItem value="content">Content Management</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.severity} onValueChange={(value) => setFilters({...filters, severity: value || undefined})}>
              <SelectTrigger>
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Severity</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="security">Security</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setFilters({});
                setSearchTerm('');
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            {filteredLogs.length} of {logs.length} audit logs displayed
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Admin</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No audit logs found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => {
                    const SeverityIcon = getSeverityIcon(log.severity_level);
                    return (
                      <TableRow key={log.id}>
                      <TableCell className="font-mono text-sm">
                        {format(new Date(log.created_at), 'MMM dd, yyyy HH:mm:ss')}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{log.admin_profile?.full_name || 'System'}</div>
                          <div className="text-sm text-muted-foreground">{log.admin_profile?.email || 'Automated Action'}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{log.action_type}</div>
                          <div className="text-sm text-muted-foreground">{log.action_description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {log.target_profile ? (
                          <div>
                            <div className="font-medium">{log.target_profile.full_name}</div>
                            <div className="text-sm text-muted-foreground">{log.target_profile.email}</div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">N/A</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {log.ip_address || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getSeverityColor(log.severity_level)} className="flex items-center gap-1 w-fit">
                          <SeverityIcon className="h-3 w-3" />
                          {log.severity_level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedLog(log)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Audit Log Details</DialogTitle>
                            </DialogHeader>
                            <ScrollArea className="max-h-96">
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-semibold">Basic Information</h4>
                                    <div className="space-y-2 text-sm">
                                      <div><strong>Timestamp:</strong> {format(new Date(selectedLog?.created_at || ''), 'PPpp')}</div>
                                      <div><strong>Action Type:</strong> {selectedLog?.action_type}</div>
                                      <div><strong>Category:</strong> {selectedLog?.action_category}</div>
                                      <div><strong>Severity:</strong> {selectedLog?.severity_level}</div>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold">Technical Details</h4>
                                    <div className="space-y-2 text-sm">
                                      <div><strong>IP Address:</strong> {selectedLog?.ip_address || 'N/A'}</div>
                                      <div><strong>Page Route:</strong> {selectedLog?.page_route || 'N/A'}</div>
                                      <div><strong>Session ID:</strong> {selectedLog?.session_id || 'N/A'}</div>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-semibold">Description</h4>
                                  <p className="text-sm">{selectedLog?.action_description}</p>
                                </div>
                                {selectedLog?.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                                  <div>
                                    <h4 className="font-semibold">Metadata</h4>
                                    <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                                      {JSON.stringify(selectedLog.metadata, null, 2)}
                                    </pre>
                                  </div>
                                )}
                                {selectedLog?.device_info && Object.keys(selectedLog.device_info).length > 0 && (
                                  <div>
                                    <h4 className="font-semibold">Device Information</h4>
                                    <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                                      {JSON.stringify(selectedLog.device_info, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditLogDashboard;