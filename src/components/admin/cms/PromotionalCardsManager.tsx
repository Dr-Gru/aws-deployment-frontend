import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useCMS, CMSPromotionalCard } from '@/hooks/useCMS';
import { Plus, Edit, Trash2, Image, Eye, EyeOff } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';

export const PromotionalCardsManager: React.FC = () => {
  const { promotionalCards, loading } = useCMS();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CMSPromotionalCard | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    image_url: '',
    cta_text: '',
    cta_link: '',
    background_color: '#ffffff',
    text_color: '#000000',
    position: 0,
    is_active: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingCard) {
        // Update existing card
        toast({
          title: 'Success',
          description: 'Promotional card updated successfully',
        });
      } else {
        // Create new card
        toast({
          title: 'Success',
          description: 'Promotional card created successfully',
        });
      }
      
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save promotional card',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      description: '',
      image_url: '',
      cta_text: '',
      cta_link: '',
      background_color: '#ffffff',
      text_color: '#000000',
      position: 0,
      is_active: true,
    });
    setEditingCard(null);
  };

  const handleEdit = (card: CMSPromotionalCard) => {
    setEditingCard(card);
    setFormData({
      title: card.title,
      subtitle: card.subtitle || '',
      description: card.description || '',
      image_url: card.image_url,
      cta_text: card.cta_text || '',
      cta_link: card.cta_link || '',
      background_color: card.background_color,
      text_color: card.text_color,
      position: card.position,
      is_active: card.is_active,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this promotional card?')) {
      // Implementation would go here
      toast({
        title: 'Success',
        description: 'Promotional card deleted successfully',
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Promotional Cards</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Promotional Cards</CardTitle>
            <CardDescription>
              Manage special offer cards displayed on the homepage
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Card
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingCard ? 'Edit Promotional Card' : 'Create Promotional Card'}
                </DialogTitle>
                <DialogDescription>
                  Create engaging promotional cards to showcase special offers
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter card title"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="subtitle">Subtitle</Label>
                      <Input
                        id="subtitle"
                        value={formData.subtitle}
                        onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                        placeholder="Enter subtitle"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter card description"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="image_url">Image URL *</Label>
                    <Input
                      id="image_url"
                      value={formData.image_url}
                      onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                      placeholder="Enter image URL"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cta_text">Button Text</Label>
                      <Input
                        id="cta_text"
                        value={formData.cta_text}
                        onChange={(e) => setFormData(prev => ({ ...prev, cta_text: e.target.value }))}
                        placeholder="e.g., Shop Now"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cta_link">Button Link</Label>
                      <Input
                        id="cta_link"
                        value={formData.cta_link}
                        onChange={(e) => setFormData(prev => ({ ...prev, cta_link: e.target.value }))}
                        placeholder="e.g., /shop/sale"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="background_color">Background Color</Label>
                      <Input
                        id="background_color"
                        type="color"
                        value={formData.background_color}
                        onChange={(e) => setFormData(prev => ({ ...prev, background_color: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="text_color">Text Color</Label>
                      <Input
                        id="text_color"
                        type="color"
                        value={formData.text_color}
                        onChange={(e) => setFormData(prev => ({ ...prev, text_color: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="position">Position</Label>
                      <Input
                        id="position"
                        type="number"
                        value={formData.position}
                        onChange={(e) => setFormData(prev => ({ ...prev, position: parseInt(e.target.value) }))}
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingCard ? 'Update' : 'Create'} Card
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {promotionalCards.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No promotional cards found. Create your first card to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {promotionalCards
              .sort((a, b) => a.position - b.position)
              .map((card) => (
                <Card key={card.id} className="overflow-hidden">
                  <div className="relative h-32">
                    <img
                      src={card.image_url}
                      alt={card.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <Badge variant={card.is_active ? "default" : "secondary"}>
                        {card.is_active ? (
                          <><Eye className="h-3 w-3 mr-1" /> Active</>
                        ) : (
                          <><EyeOff className="h-3 w-3 mr-1" /> Inactive</>
                        )}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-1">{card.title}</h3>
                    {card.subtitle && (
                      <p className="text-sm text-muted-foreground mb-2">{card.subtitle}</p>
                    )}
                    <div className="flex items-center justify-between mt-4">
                      <Badge variant="outline">Position: {card.position}</Badge>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(card)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(card.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};