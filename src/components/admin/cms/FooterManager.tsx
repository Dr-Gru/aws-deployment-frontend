import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Edit, Plus, Trash2, ExternalLink, Mail, Phone, MapPin } from 'lucide-react';
import { useCMS, CMSFooterContent } from '@/hooks/useCMS';

export const FooterManager = () => {
  const { footerContent, updateFooterContent } = useCMS();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<CMSFooterContent | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: {} as any
  });

  const handleEdit = (section: CMSFooterContent) => {
    setFormData({
      title: section.title,
      content: section.content
    });
    setEditingSection(section);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingSection) return;
    
    await updateFooterContent(editingSection.section_key, {
      title: formData.title,
      content: formData.content
    });
    
    setIsDialogOpen(false);
    setEditingSection(null);
  };

  const updateContentField = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        [field]: value
      }
    }));
  };

  const addLink = (section: 'links' | 'social') => {
    const currentLinks = formData.content[section] || [];
    updateContentField(section, [
      ...currentLinks,
      section === 'social' 
        ? { platform: '', url: '' }
        : { text: '', url: '' }
    ]);
  };



  const updateLink = (section: 'links' | 'social', index: number, field: string, value: string) => {
    const currentLinks = [...(formData.content[section] || [])];
    currentLinks[index] = { ...currentLinks[index], [field]: value };
    updateContentField(section, currentLinks);
  };



  const removeLink = (section: 'links' | 'social', index: number) => {
    const currentLinks = [...(formData.content[section] || [])];
    currentLinks.splice(index, 1);
    updateContentField(section, currentLinks);
  };



  const getSectionIcon = (sectionKey: string) => {
    switch (sectionKey) {
      case 'about': return <Badge className="h-4 w-4" />;
      case 'quick_links': return <ExternalLink className="h-4 w-4" />;
      case 'contact': return <Phone className="h-4 w-4" />;
      case 'social': return <ExternalLink className="h-4 w-4" />;
      default: return <Badge className="h-4 w-4" />;
    }
  };

  const renderSectionContent = (section: CMSFooterContent) => {
    const content = section.content;
    
    switch (section.section_key) {
      case 'about':
        return (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{content.text}</p>
          </div>
        );
      
      case 'quick_links':
        return (
          <div className="space-y-1">
            {content.links?.map((link: any, index: number) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <ExternalLink className="h-3 w-3" />
                <span>{link.text} → {link.url}</span>
              </div>
            ))}
          </div>
        );
      
      case 'contact':
        return (
          <div className="space-y-2">
            {content.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-3 w-3" />
                <span>{content.email}</span>
              </div>
            )}
            {content.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-3 w-3" />
                <span>{content.phone}</span>
              </div>
            )}
            {content.address && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-3 w-3" />
                <span>{content.address}</span>
              </div>
            )}
          </div>
        );
      
      case 'social':
        return (
          <div className="space-y-1">
            {content.links?.map((link: any, index: number) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <ExternalLink className="h-3 w-3" />
                <span className="capitalize">{link.platform} → {link.url}</span>
              </div>
            ))}
          </div>
        );
      
      default:
        return <p className="text-sm text-muted-foreground">Custom content</p>;
    }
  };

  const renderEditForm = () => {
    if (!editingSection) return null;

    const content = formData.content;

    switch (editingSection.section_key) {
      case 'about':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="about-text">About Text</Label>
              <Textarea
                id="about-text"
                value={content.text || ''}
                onChange={(e) => updateContentField('text', e.target.value)}
                rows={3}
              />
            </div>
          </div>
        );

      case 'quick_links':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Quick Links</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => addLink('links')}>
                <Plus className="h-4 w-4 mr-1" />
                Add Link
              </Button>
            </div>
            {(content.links || []).map((link: any, index: number) => (
              <div key={index} className="grid gap-2 md:grid-cols-3 items-end">
                <div className="space-y-1">
                  <Label htmlFor={`link-text-${index}`}>Text</Label>
                  <Input
                    id={`link-text-${index}`}
                    value={link.text || ''}
                    onChange={(e) => updateLink('links', index, 'text', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`link-url-${index}`}>URL</Label>
                  <Input
                    id={`link-url-${index}`}
                    value={link.url || ''}
                    onChange={(e) => updateLink('links', index, 'url', e.target.value)}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeLink('links', index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={content.email || ''}
                  onChange={(e) => updateContentField('email', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-phone">Phone</Label>
                <Input
                  id="contact-phone"
                  value={content.phone || ''}
                  onChange={(e) => updateContentField('phone', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-address">Address</Label>
              <Textarea
                id="contact-address"
                value={content.address || ''}
                onChange={(e) => updateContentField('address', e.target.value)}
                rows={2}
              />
            </div>
          </div>
        );

      case 'social':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Social Media Links</Label>
              <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => addLink('social')}>
                <Plus className="h-4 w-4 mr-1" />
                Add Social Link
              </Button>
            </div>
            {(content.social || []).map((link: any, index: number) => (
              <div key={index} className="grid gap-2 md:grid-cols-3 items-end">
                <div className="space-y-1">
                  <Label htmlFor={`social-platform-${index}`}>Platform</Label>
                  <Input
                    id={`social-platform-${index}`}
                    value={link.platform || ''}
                    onChange={(e) => 
                      updateLink('social', index, 'platform', e.target.value)}
                    placeholder="facebook, instagram, twitter"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`social-url-${index}`}>URL</Label>
                  <Input
                    id={`social-url-${index}`}
                    value={link.url || ''}
                    onChange={(e) => 
                      updateLink('social', index, 'url', e.target.value)}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeLink('social', index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            <Label htmlFor="custom-content">Content (JSON)</Label>
            <Textarea
              id="custom-content"
              value={JSON.stringify(content, null, 2)}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  setFormData(prev => ({ ...prev, content: parsed }));
                } catch (err) {
                  // Invalid JSON, don't update
                }
              }}
              rows={5}
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Footer Management</h2>
          <p className="text-muted-foreground">
            Manage footer sections, links, and contact information
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {footerContent
          .sort((a, b) => a.position - b.position)
          .map((section) => (
            <Card key={section.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getSectionIcon(section.section_key)}
                    {section.title}
                    <Badge variant={section.is_active ? "default" : "secondary"}>
                      {section.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(section)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  Section: {section.section_key} • Position: {section.position}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderSectionContent(section)}
              </CardContent>
            </Card>
          ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Footer Section</DialogTitle>
            <DialogDescription>
              Update {editingSection?.title.toLowerCase()} content
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="section-title">Section Title</Label>
              <Input
                id="section-title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            {renderEditForm()}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Update Section
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};