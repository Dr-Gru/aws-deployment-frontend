import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { useOnboarding, OnboardingRequirement } from '@/hooks/useOnboarding';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const FIELD_TYPES = [
  { value: 'text', label: 'Text Input' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'url', label: 'URL' },
  { value: 'select', label: 'Select Dropdown' },
  { value: 'file', label: 'File Upload' },
  { value: 'rich_text', label: 'Rich Text' },
];

const ROLES = [
  { value: 'vendor', label: 'Vendor' },
  { value: 'retailer', label: 'Retailer' },
  { value: 'manufacturer', label: 'Manufacturer' },
];

export const OnboardingManager = () => {
  const {
    requirements,
    loading,
    fetchRequirements,
    createRequirement,
    updateRequirement,
    deleteRequirement,
  } = useOnboarding();

  const [selectedRole, setSelectedRole] = useState<'vendor' | 'retailer' | 'manufacturer'>('vendor');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState<OnboardingRequirement | null>(null);
  const [formData, setFormData] = useState<{
    label: string;
    field_type: 'text' | 'textarea' | 'select' | 'file' | 'email' | 'phone' | 'url' | 'rich_text';
    is_mandatory: boolean;
    description: string;
    placeholder: string;
    select_options: string;
  }>({
    label: '',
    field_type: 'text',
    is_mandatory: true,
    description: '',
    placeholder: '',
    select_options: '',
  });

  useEffect(() => {
    fetchRequirements();
  }, []);

  const roleRequirements = requirements.filter(req => req.role === selectedRole);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const requirementData = {
        ...formData,
        role: selectedRole,
        position: roleRequirements.length,
        is_active: true,
        select_options: formData.field_type === 'select' && formData.select_options 
          ? JSON.parse(formData.select_options) 
          : null,
      };

      if (editingRequirement) {
        await updateRequirement(editingRequirement.id, requirementData);
      } else {
        await createRequirement(requirementData);
      }

      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving requirement:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      label: '',
      field_type: 'text',
      is_mandatory: true,
      description: '',
      placeholder: '',
      select_options: '',
    });
    setEditingRequirement(null);
  };

  const handleEdit = (requirement: OnboardingRequirement) => {
    setFormData({
      label: requirement.label,
      field_type: requirement.field_type,
      is_mandatory: requirement.is_mandatory,
      description: requirement.description || '',
      placeholder: requirement.placeholder || '',
      select_options: requirement.select_options ? JSON.stringify(requirement.select_options) : '',
    });
    setEditingRequirement(requirement);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this requirement?')) {
      await deleteRequirement(id);
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const items = Array.from(roleRequirements);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update positions
    for (let i = 0; i < items.length; i++) {
      if (items[i].position !== i) {
        await updateRequirement(items[i].id, { position: i });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Onboarding Requirements</h2>
          <p className="text-muted-foreground">Configure onboarding requirements for different user roles</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Requirement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingRequirement ? 'Edit' : 'Add'} Onboarding Requirement
                </DialogTitle>
                <DialogDescription>
                  Configure a new requirement for user onboarding
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="label" className="text-right">
                    Label *
                  </Label>
                  <Input
                    id="label"
                    value={formData.label}
                    onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="field_type" className="text-right">
                    Field Type *
                  </Label>
                  <Select value={formData.field_type} onValueChange={(value: any) => setFormData(prev => ({ ...prev, field_type: value }))}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FIELD_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="col-span-3"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="placeholder" className="text-right">
                    Placeholder
                  </Label>
                  <Input
                    id="placeholder"
                    value={formData.placeholder}
                    onChange={(e) => setFormData(prev => ({ ...prev, placeholder: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
                {formData.field_type === 'select' && (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="select_options" className="text-right">
                      Options (JSON)
                    </Label>
                    <Textarea
                      id="select_options"
                      value={formData.select_options}
                      onChange={(e) => setFormData(prev => ({ ...prev, select_options: e.target.value }))}
                      className="col-span-3"
                      placeholder='["Option 1", "Option 2", "Option 3"]'
                      rows={3}
                    />
                  </div>
                )}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="is_mandatory" className="text-right">
                    Mandatory
                  </Label>
                  <Switch
                    id="is_mandatory"
                    checked={formData.is_mandatory}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_mandatory: checked }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingRequirement ? 'Update' : 'Create'} Requirement
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={selectedRole} onValueChange={(value: any) => setSelectedRole(value)}>
        <TabsList className="grid w-full grid-cols-3">
          {ROLES.map(role => (
            <TabsTrigger key={role.value} value={role.value}>
              {role.label}
            </TabsTrigger>
          ))}
        </TabsList>
        
        {ROLES.map(role => (
          <TabsContent key={role.value} value={role.value}>
            <Card>
              <CardHeader>
                <CardTitle>{role.label} Onboarding Requirements</CardTitle>
                <CardDescription>
                  Configure the fields required for {role.label.toLowerCase()} onboarding
                </CardDescription>
              </CardHeader>
              <CardContent>
                {roleRequirements.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No requirements configured for {role.label.toLowerCase()}s yet.
                    Click "Add Requirement" to get started.
                  </div>
                ) : (
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="requirements">
                      {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                          {roleRequirements
                            .sort((a, b) => a.position - b.position)
                            .map((requirement, index) => (
                            <Draggable key={requirement.id} draggableId={requirement.id} index={index}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className="flex items-center gap-3 p-4 border rounded-lg bg-card"
                                >
                                  <div {...provided.dragHandleProps}>
                                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-medium">{requirement.label}</span>
                                      <Badge variant={requirement.is_mandatory ? "default" : "secondary"}>
                                        {requirement.is_mandatory ? 'Mandatory' : 'Optional'}
                                      </Badge>
                                      <Badge variant="outline">
                                        {FIELD_TYPES.find(t => t.value === requirement.field_type)?.label}
                                      </Badge>
                                    </div>
                                    {requirement.description && (
                                      <p className="text-sm text-muted-foreground">{requirement.description}</p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => handleEdit(requirement)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => handleDelete(requirement.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};