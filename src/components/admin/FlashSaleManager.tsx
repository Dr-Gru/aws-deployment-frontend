import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Percent, Clock, DollarSign, Eye, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useFlashSales } from '@/hooks/useFlashSales';
import { useProducts } from '@/hooks/useProducts';
import { useServices } from '@/hooks/useServices';
import { toast } from '@/hooks/use-toast';

export const FlashSaleManager = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    discount_percentage: '',
    start_date: undefined as Date | undefined,
    end_date: undefined as Date | undefined,
    max_quantity: '',
    item_type: 'product' as 'product' | 'service',
    partner_id: '',
    items: [] as string[],
  });

  const { flashSales, loading, fetchFlashSales, createFlashSale, updateFlashSale, deleteFlashSale } = useFlashSales();
  const { products, fetchProducts } = useProducts();
  const { services, fetchServices } = useServices();

  useEffect(() => {
    fetchFlashSales();
    fetchProducts();
    fetchServices();
  }, []);

  const handleCreateSale = async () => {
    if (!formData.name || !formData.start_date || !formData.end_date || !formData.discount_percentage) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      await createFlashSale({
        title: formData.name,
        description: formData.description,
        discount_type: 'percentage',
        start_date: formData.start_date.toISOString(),
        end_date: formData.end_date.toISOString(),
        discount_value: parseFloat(formData.discount_percentage),
        stock_limit: formData.max_quantity ? parseInt(formData.max_quantity) : undefined,
        is_featured: false,
        items: formData.items.map(itemId => {
          const originalPrice = formData.item_type === 'product' 
            ? products.find(p => p.id === itemId)?.price || 0
            : services.find(s => s.id === itemId)?.price || 0;
          return {
            [formData.item_type === 'product' ? 'product_id' : 'service_id']: itemId,
            original_price: originalPrice,
            sale_price: originalPrice * (1 - parseFloat(formData.discount_percentage) / 100),
          };
        }),
      });

      setShowCreateForm(false);
      setFormData({
        name: '',
        description: '',
        discount_percentage: '',
        start_date: undefined,
        end_date: undefined,
        max_quantity: '',
        item_type: 'product',
        partner_id: '',
        items: [],
      });
      
      toast({
        title: "Success",
        description: "Flash sale created successfully",
      });
    } catch (error) {
      console.error('Error creating flash sale:', error);
      toast({
        title: "Error",
        description: "Failed to create flash sale",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSale = async (saleId: string) => {
    if (confirm('Are you sure you want to delete this flash sale?')) {
      try {
        await deleteFlashSale(saleId);
        toast({
          title: "Success",
          description: "Flash sale deleted successfully",
        });
      } catch (error) {
        console.error('Error deleting flash sale:', error);
        toast({
          title: "Error",
          description: "Failed to delete flash sale",
          variant: "destructive",
        });
      }
    }
  };

  const getStatusBadge = (sale: any) => {
    const now = new Date();
    const start = new Date(sale.start_date);
    const end = new Date(sale.end_date);

    if (!sale.is_active) {
      return <Badge variant="secondary">Inactive</Badge>;
    } else if (now < start) {
      return <Badge variant="outline">Upcoming</Badge>;
    } else if (now >= start && now <= end) {
      return <Badge variant="default">Active</Badge>;
    } else {
      return <Badge variant="destructive">Expired</Badge>;
    }
  };

  const availableItems = formData.item_type === 'product' ? products : services;
  const filteredItems = formData.partner_id 
    ? availableItems.filter(item => 
        formData.item_type === 'product' 
          ? (item as any).retailer_id === formData.partner_id
          : (item as any).vendor_id === formData.partner_id
      )
    : availableItems;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Flash Sale Management</h2>
          <p className="text-muted-foreground">Create and manage promotional flash sales</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          Create Flash Sale
        </Button>
      </div>

      {/* Create Flash Sale Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Flash Sale</CardTitle>
            <CardDescription>Set up a limited-time promotional sale</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Sale Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Summer Beauty Sale"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="discount">Discount Percentage *</Label>
                <Input
                  id="discount"
                  type="number"
                  value={formData.discount_percentage}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount_percentage: e.target.value }))}
                  placeholder="e.g., 25"
                  min="1"
                  max="99"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your flash sale..."
                rows={3}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Start Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.start_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.start_date ? format(formData.start_date, "PPP") : "Pick start date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.start_date}
                      onSelect={(date) => setFormData(prev => ({ ...prev, start_date: date }))}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.end_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.end_date ? format(formData.end_date, "PPP") : "Pick end date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.end_date}
                      onSelect={(date) => setFormData(prev => ({ ...prev, end_date: date }))}
                      disabled={(date) => date < (formData.start_date || new Date())}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="max_quantity">Max Quantity (Optional)</Label>
                <Input
                  id="max_quantity"
                  type="number"
                  value={formData.max_quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, max_quantity: e.target.value }))}
                  placeholder="e.g., 100"
                  min="1"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Item Type</Label>
                <Select value={formData.item_type} onValueChange={(value: 'product' | 'service') => setFormData(prev => ({ ...prev, item_type: value, items: [] }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">Products</SelectItem>
                    <SelectItem value="service">Services</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Select Items</Label>
                <Select 
                  value="" 
                  onValueChange={(value) => {
                    if (value && !formData.items.includes(value)) {
                      setFormData(prev => ({ ...prev, items: [...prev.items, value] }));
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Add items to sale" />
                  </SelectTrigger>
                  <SelectContent>
                     {filteredItems.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} - KSh {item.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.items.length > 0 && (
              <div className="space-y-2">
                <Label>Selected Items</Label>
                <div className="flex flex-wrap gap-2">
                  {formData.items.map((itemId) => {
                    const item = filteredItems.find(i => i.id === itemId);
                    return (
                      <Badge key={itemId} variant="secondary" className="px-3 py-1">
                        {item?.name}
                        <button
                          onClick={() => setFormData(prev => ({ 
                            ...prev, 
                            items: prev.items.filter(id => id !== itemId) 
                          }))}
                          className="ml-2 text-muted-foreground hover:text-foreground"
                        >
                          ×
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={handleCreateSale} disabled={loading}>
                Create Flash Sale
              </Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Flash Sales List */}
      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading flash sales...</p>
          </div>
        ) : flashSales.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Percent className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No flash sales created yet</p>
            </CardContent>
          </Card>
        ) : (
          flashSales.map((sale) => (
            <Card key={sale.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {sale.title || 'Flash Sale'}
                      {getStatusBadge(sale)}
                    </CardTitle>
                    <CardDescription>{sale.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDeleteSale(sale.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Percent className="h-4 w-4 text-muted-foreground" />
                    <span>{sale.discount_value || 0}% off</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{format(new Date(sale.start_date), "MMM dd")} - {format(new Date(sale.end_date), "MMM dd")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span>0 items</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Sold:</span>
                    <span>0 / ∞</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default FlashSaleManager;