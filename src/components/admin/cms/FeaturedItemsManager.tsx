import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Star, Trash2, Package, Wrench, Store, Building } from 'lucide-react';
import { useCMS, CMSFeaturedItem } from '@/hooks/useCMS';
import { useProducts } from '@/hooks/useProducts';
import { useServices } from '@/hooks/useServices';
import { useUsers } from '@/hooks/useUsers';

interface ItemOption {
  id: string;
  name: string;
  type: 'product' | 'service' | 'vendor' | 'retailer' | 'manufacturer';
}

export const FeaturedItemsManager = () => {
  const { featuredItems, addFeaturedItem, removeFeaturedItem, loading: cmsLoading } = useCMS();
  const { products } = useProducts();
  const { services } = useServices();
  const { users, loading: usersLoading, fetchUsers } = useUsers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [availableItems, setAvailableItems] = useState<ItemOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch users when component mounts
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter business users from the users hook
  const businessUsers = useMemo(() => {
    console.log('🔍 All users:', users);
    const filtered = users.filter(user => 
      ['vendor', 'retailer', 'manufacturer'].includes(user.role)
    );
    console.log('🏢 Business users:', filtered);
    return filtered;
  }, [users]);

  // Update available items when type changes
  useEffect(() => {
    let items: ItemOption[] = [];
    
    switch (selectedType) {
      case 'product':
        items = products.map(p => ({ id: p.id, name: p.name, type: 'product' as const }));
        break;
      case 'service':
        items = services.map(s => ({ id: s.id, name: s.name, type: 'service' as const }));
        break;
      case 'vendor':
      case 'retailer':
      case 'manufacturer':
        items = businessUsers
          .filter(user => user.role === selectedType)
          .map(user => ({ 
            id: user.id, 
            name: user.businessName || user.fullName || 'Unknown', 
            type: selectedType as any 
          }));
        break;
    }
    
    setAvailableItems(items);
    setSelectedItem('');
  }, [selectedType, products, services, businessUsers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedType || !selectedItem) return;
    
    setLoading(true);
    
    const maxPosition = Math.max(...featuredItems.map(f => f.position), -1);
    
    await addFeaturedItem({
      itemType: selectedType as any,
      itemId: selectedItem,
      position: maxPosition + 1,
      isActive: true
    });
    
    setLoading(false);
    setIsDialogOpen(false);
    setSelectedType('');
    setSelectedItem('');
  };

  const handleRemove = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this featured item?')) {
      await removeFeaturedItem(id);
    }
  };

  const getItemTypeIcon = (type: string) => {
    switch (type) {
      case 'product': return <Package className="h-4 w-4" />;
      case 'service': return <Wrench className="h-4 w-4" />;
      case 'vendor': return <Store className="h-4 w-4" />;
      case 'retailer': return <Building className="h-4 w-4" />;
      case 'manufacturer': return <Building className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  const getItemName = (item: CMSFeaturedItem) => {
    switch (item.itemType) {
      case 'product':
        return products.find(p => p.id === item.itemId)?.name || 'Unknown Product';
      case 'service':
        return services.find(s => s.id === item.itemId)?.name || 'Unknown Service';
      default:
        return businessUsers.find(v => v.id === item.itemId)?.businessName || 
               businessUsers.find(v => v.id === item.itemId)?.fullName || 
               'Unknown Business';
    }
  };

  const groupedItems = featuredItems.reduce((acc, item) => {
    if (!acc[item.itemType]) {
      acc[item.itemType] = [];
    }
    acc[item.itemType].push(item);
    return acc;
  }, {} as Record<string, CMSFeaturedItem[]>);

  if (loading || usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading featured items...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Featured Items</h2>
          <p className="text-muted-foreground">
            Manage featured products, services, and business partners
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Featured Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Featured Item</DialogTitle>
              <DialogDescription>
                Select a product, service, or business to feature
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select item type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">Product</SelectItem>
                    <SelectItem value="service">Service</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                    <SelectItem value="retailer">Retailer</SelectItem>
                    <SelectItem value="manufacturer">Manufacturer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedType && (
                <div className="space-y-2">
                  <Select value={selectedItem} onValueChange={setSelectedItem}>
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${selectedType}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableItems.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || !selectedType || !selectedItem}>
                  {loading ? 'Adding...' : 'Add Featured Item'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {Object.keys(groupedItems).length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Star className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No featured items yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start featuring products, services, and businesses to highlight them
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Featured Item
              </Button>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedItems).map(([type, items]) => (
            <Card key={type}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 capitalize">
                  {getItemTypeIcon(type)}
                  Featured {type}s ({items.length})
                </CardTitle>
                <CardDescription>
                  Manage featured {type}s displayed prominently on the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {items
                    .sort((a, b) => a.position - b.position)
                    .map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {getItemTypeIcon(item.itemType)}
                          <div>
                            <h4 className="font-medium">{getItemName(item)}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline">Position {item.position}</Badge>
                              <Badge variant={item.isActive ? "default" : "secondary"}>
                                {item.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemove(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};