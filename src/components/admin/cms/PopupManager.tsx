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
    popup_type: 'announcement' as 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement',
    target_pages: [] as string[],
    start_date: '',
    end_date: '',
    max_displays_per_session: 1,
    is_active: true
  });

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      popup_type: 'announcement' as 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement',
      target_pages: [],
      start_date: '',
      end_date: '',
      max_displays_per_session: 1,
      is_active: true
    });
    setEditingPopup(null);
  };

  const handleEdit = (popup: CMSPopup) => {
    setFormData({
      title: popup.title,
      content: popup.content,
      popup_type: popup.popup_type,
      target_pages: popup.target_pages || [],
      start_date: popup.start_date ? new Date(popup.start_date).toISOString().slice(0, 16) : '',
      end_date: popup.end_date ? new Date(popup.end_date).toISOString().slice(0, 16) : '',
      max_displays_per_session: popup.max_displays_per_session,
      is_active: popup.is_active
    });
    setEditingPopup(popup);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const popupData = {
      ...formData,
      start_date: formData.start_date ? new Date(formData.start_date).toISOString() : undefined,
      end_date: formData.end_date ? new Date(formData.end_date).toISOString() : undefined,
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
      target_pages: prev.target_pages.includes(page)
        ? prev.target_pages.filter(p => p !== page)
        : [...prev.target_pages, page]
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
    if (!popup.is_active) return false;
    
    const now = new Date();
    if (popup.start_date && new Date(popup.start_date) > now) return false;
    if (popup.end_date && new Date(popup.end_date) < now) return false;
    
    return true;
  };

  const getPopupStatus = (popup: CMSPopup) => {
    if (!popup.is_active) return { label: 'Inactive', variant: 'secondary' as const };
    
    const now = new Date();
    if (popup.start_date && new Date(popup.start_date) > now) {
      return { label: 'Scheduled', variant: 'outline' as const };
    }
    if (popup.end_date && new Date(popup.end_date) < now) {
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
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="popup-type">Type *</Label>
                  <Select 
                    value={formData.popup_type} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, popup_type: value }))}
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
                        checked={formData.target_pages.includes(page.value)}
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
                    value={formData.start_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-displays">Max Displays per Session</Label>
                  <Input
                    id="max-displays"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.max_displays_per_session}
                    onChange={(e) => setFormData(prev => ({ ...prev, max_displays_per_session: parseInt(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is-active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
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
                      <span>{getPopupTypeIcon(popup.popup_type)}</span>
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
                        onClick={() => updatePopup(popup.id, { is_active: !popup.is_active })}
                      >
                        <Switch checked={popup.is_active} />
                      </Button>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {getPopupTypeLabel(popup.popup_type)} • Max displays: {popup.max_displays_per_session}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm">{popup.content}</p>
                    
                    {popup.target_pages && popup.target_pages.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          Target pages: {popup.target_pages.join(', ')}
                        </span>
                      </div>
                    )}
                    
                    {(popup.start_date || popup.end_date) && (
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {popup.start_date && (
                          <span>Starts: {new Date(popup.start_date).toLocaleString()}</span>
                        )}
                        {popup.end_date && (
                          <span>Ends: {new Date(popup.end_date).toLocaleString()}</span>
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