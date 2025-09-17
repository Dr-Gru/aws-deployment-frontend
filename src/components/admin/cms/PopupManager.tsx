import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, MessageSquare, Calendar, Target, AlertTriangle } from 'lucide-react';
import { useCMS, CMSPopup } from '@/hooks/useCMS';

const POPUP_TYPES = [
  { value: 'promotion', label: 'Promotion', icon: '🎉' },
  { value: 'alert', label: 'Alert', icon: '⚠️' },
  { value: 'discount', label: 'Discount', icon: '💰' },
  { value: 'maintenance', label: 'Maintenance', icon: '🔧' },
  { value: 'announcement', label: 'Announcement', icon: '📢' },
];

const TARGET_PAGES = [
  { value: '/', label: 'Homepage' },
  { value: '/browse', label: 'Browse Page' },
  { value: '/shop', label: 'Shop Page' },
  { value: '/services', label: 'Services Page' },
  { value: '/appointments', label: 'Appointments Page' },
  { value: '*', label: 'All Pages' },
];

export const PopupManager = () => {
  const { popups, createPopup, updatePopup, loading } = useCMS();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPopup, setEditingPopup] = useState<CMSPopup | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    popupType: 'announcement' as 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement',
    targetPages: [] as string[],
    startDate: '',
    endDate: '',
    maxDisplaysPerSession: 1,
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      popupType: 'announcement' as 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement',
      targetPages: [],
      startDate: '',
      endDate: '',
      maxDisplaysPerSession: 1,
      isActive: true
    });
    setEditingPopup(null);
  };

  const handleEdit = (popup: CMSPopup) => {
    setFormData({
      title: popup.title,
      content: popup.content,
      popupType: popup.popupType,
      targetPages: popup.targetPages || [],
      startDate: popup.startDate ? new Date(popup.startDate).toISOString().slice(0, 16) : '',
      endDate: popup.endDate ? new Date(popup.endDate).toISOString().slice(0, 16) : '',
      maxDisplaysPerSession: popup.maxDisplaysPerSession,
      isActive: popup.isActive
    });
    setEditingPopup(popup);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const popupData = {
      ...formData,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
    };
    
    if (editingPopup) {
      await updatePopup(editingPopup.id, popupData);
    } else {
      await createPopup(popupData);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const toggleTargetPage = (page: string) => {
    setFormData(prev => ({
      ...prev,
      targetPages: prev.targetPages.includes(page)
        ? prev.targetPages.filter(p => p !== page)
        : [...prev.targetPages, page]
    }));
  };

  const getPopupTypeIcon = (type: string) => {
    const popupType = POPUP_TYPES.find(t => t.value === type);
    return popupType?.icon || '📢';
  };

  const getPopupTypeLabel = (type: string) => {
    const popupType = POPUP_TYPES.find(t => t.value === type);
    return popupType?.label || type;
  };

  const isPopupActive = (popup: CMSPopup) => {
    if (!popup.isActive) return false;
    
    const now = new Date();
    if (popup.startDate && new Date(popup.startDate) > now) return false;
    if (popup.endDate && new Date(popup.endDate) < now) return false;
    
    return true;
  };

  const getPopupStatus = (popup: CMSPopup) => {
    if (!popup.isActive) return { label: 'Inactive', variant: 'secondary' as const };
    
    const now = new Date();
    if (popup.startDate && new Date(popup.startDate) > now) {
      return { label: 'Scheduled', variant: 'outline' as const };
    }
    if (popup.endDate && new Date(popup.endDate) < now) {
      return { label: 'Expired', variant: 'destructive' as const };
    }
    
    return { label: 'Active', variant: 'default' as const };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading popups...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Popup & Announcement Manager</h2>
          <p className="text-muted-foreground">
            Create and manage popups, alerts, and promotional announcements
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Create Popup
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPopup ? 'Edit Popup' : 'Create New Popup'}
              </DialogTitle>
              <DialogDescription>
                Configure popup content, targeting, and scheduling
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter popup title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="popup-type">Type *</Label>
                  <Select 
                    value={formData.popupType} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, popupType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {POPUP_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-3">
                <Label>Target Pages</Label>
                <div className="grid gap-2 md:grid-cols-2">
                  {TARGET_PAGES.map((page) => (
                    <div key={page.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`page-${page.value}`}
                        checked={formData.targetPages.includes(page.value)}
                        onChange={() => toggleTargetPage(page.value)}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor={`page-${page.value}`} className="text-sm">
                        {page.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-displays">Max Displays per Session</Label>
                  <Input
                    id="max-displays"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.maxDisplaysPerSession}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxDisplaysPerSession: parseInt(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is-active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="is-active">Active</Label>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!formData.title || !formData.content}>
                  {editingPopup ? 'Update' : 'Create'} Popup
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {popups.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No popups yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create popups to announce promotions, alerts, and important updates
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Popup
              </Button>
            </CardContent>
          </Card>
        ) : (
          popups.map((popup) => {
            const status = getPopupStatus(popup);
            return (
              <Card key={popup.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>{getPopupTypeIcon(popup.popupType)}</span>
                      {popup.title}
                      <Badge variant={status.variant}>
                        {status.label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(popup)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updatePopup(popup.id, { isActive: !popup.isActive })}
                      >
                        <Switch checked={popup.isActive} />
                      </Button>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {getPopupTypeLabel(popup.popupType)} • Max displays: {popup.maxDisplaysPerSession}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm">{popup.content}</p>
                    
                    {popup.targetPages && popup.targetPages.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          Target pages: {popup.targetPages.join(', ')}
                        </span>
                      </div>
                    )}
                    
                    {(popup.startDate || popup.endDate) && (
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {popup.startDate && (
                          <span>Starts: {new Date(popup.startDate).toLocaleString()}</span>
                        )}
                        {popup.endDate && (
                          <span>Ends: {new Date(popup.endDate).toLocaleString()}</span>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};