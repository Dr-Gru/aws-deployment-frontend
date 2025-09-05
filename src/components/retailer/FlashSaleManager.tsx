import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useFlashSales, CreateFlashSaleData } from '@/hooks/useFlashSales';
import { useProducts } from '@/hooks/useProducts';
import { useServices } from '@/hooks/useServices';
import { formatPrice } from '@/utils/formatPrice';
import { Plus, Zap, Clock, Percent, Image, X } from 'lucide-react';

interface FlashSaleFormData {
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  stock_limit: number;
  max_per_customer: number;
  is_featured: boolean;
  image_url: string;
  selectedItems: {
    id: string;
    type: 'product' | 'service';
    name: string;
    original_price: number;
    sale_price: number;
  }[];
}

export const FlashSaleManager = () => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { createFlashSale, flashSales, loading } = useFlashSales();
  const { products } = useProducts();
  const { services } = useServices();
  
  const [formData, setFormData] = useState<FlashSaleFormData>({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    discount_type: 'percentage',
    discount_value: 0,
    stock_limit: 100,
    max_per_customer: 5,
    is_featured: false,
    image_url: '',
    selectedItems: [],
  });

  const [availableItems, setAvailableItems] = useState<Array<{
    id: string;
    type: 'product' | 'service';
    name: string;
    price: number;
  }>>([]);

  useEffect(() => {
    const items = [
      ...products.map(p => ({ id: p.id, type: 'product' as const, name: p.name, price: p.price })),
      ...services.map(s => ({ id: s.id, type: 'service' as const, name: s.name, price: s.price }))
    ];
    setAvailableItems(items);
  }, [products, services]);

  const calculateSalePrice = (originalPrice: number) => {
    if (formData.discount_type === 'percentage') {
      return originalPrice * (1 - formData.discount_value / 100);
    } else {
      return Math.max(0, originalPrice - formData.discount_value);
    }
  };

  const handleItemToggle = (item: typeof availableItems[0], checked: boolean) => {
    if (checked) {
      const salePrice = calculateSalePrice(item.price);
      setFormData(prev => ({
        ...prev,
        selectedItems: [...prev.selectedItems, {
          id: item.id,
          type: item.type,
          name: item.name,
          original_price: item.price,
          sale_price: salePrice,
        }]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        selectedItems: prev.selectedItems.filter(i => i.id !== item.id)
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const flashSaleData: CreateFlashSaleData = {
        title: formData.title,
        description: formData.description,
        start_date: formData.start_date,
        end_date: formData.end_date,
        discount_type: formData.discount_type,
        discount_value: formData.discount_value,
        stock_limit: formData.stock_limit,
        max_per_customer: formData.max_per_customer,
        is_featured: formData.is_featured,
        image_url: formData.image_url,
        items: formData.selectedItems.map(item => ({
          [item.type === 'product' ? 'product_id' : 'service_id']: item.id,
          original_price: item.original_price,
          sale_price: item.sale_price,
        }))
      };

      const success = await createFlashSale(flashSaleData);
      
      if (success) {
        setOpen(false);
        // Reset form
        setFormData({
          title: '',
          description: '',
          start_date: '',
          end_date: '',
          discount_type: 'percentage',
          discount_value: 0,
          stock_limit: 100,
          max_per_customer: 5,
          is_featured: false,
          image_url: '',
          selectedItems: [],
        });
      }
    } catch (error) {
      console.error('Error creating flash sale:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update sale prices when discount changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      selectedItems: prev.selectedItems.map(item => ({
        ...item,
        sale_price: calculateSalePrice(item.original_price)
      }))
    }));
  }, [formData.discount_type, formData.discount_value]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Flash Sale Management</h2>
          <p className="text-muted-foreground">Create and manage your flash sales</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Flash Sale
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Flash Sale</DialogTitle>
              <DialogDescription>
                Set up a new flash sale with discounted products and services
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Flash Sale Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g., Weekend Flash Sale"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="image_url">Banner Image URL</Label>
                      <div className="flex gap-2">
                        <Input
                          id="image_url"
                          value={formData.image_url}
                          onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                          placeholder="https://example.com/banner.jpg"
                        />
                        <Button type="button" variant="outline" size="icon">
                          <Image className="h-4 w-4" />
                        </Button>
                      </div>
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
                </CardContent>
              </Card>

              {/* Schedule & Discount */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Schedule & Discount</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start_date">Start Date & Time *</Label>
                      <Input
                        id="start_date"
                        type="datetime-local"
                        value={formData.start_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end_date">End Date & Time *</Label>
                      <Input
                        id="end_date"
                        type="datetime-local"
                        value={formData.end_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="discount_type">Discount Type *</Label>
                      <Select 
                        value={formData.discount_type} 
                        onValueChange={(value: 'percentage' | 'fixed') => 
                          setFormData(prev => ({ ...prev, discount_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">
                            <div className="flex items-center gap-2">
                              <Percent className="h-4 w-4" />
                              Percentage
                            </div>
                          </SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="discount_value">
                        Discount Value * ({formData.discount_type === 'percentage' ? '%' : 'KES'})
                      </Label>
                      <Input
                        id="discount_value"
                        type="number"
                        min="0"
                        max={formData.discount_type === 'percentage' ? 100 : undefined}
                        value={formData.discount_value}
                        onChange={(e) => setFormData(prev => ({ ...prev, discount_value: Number(e.target.value) }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stock_limit">Stock Limit</Label>
                      <Input
                        id="stock_limit"
                        type="number"
                        min="1"
                        value={formData.stock_limit}
                        onChange={(e) => setFormData(prev => ({ ...prev, stock_limit: Number(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="max_per_customer">Max per Customer</Label>
                      <Input
                        id="max_per_customer"
                        type="number"
                        min="1"
                        value={formData.max_per_customer}
                        onChange={(e) => setFormData(prev => ({ ...prev, max_per_customer: Number(e.target.value) }))}
                        className="w-24"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="is_featured"
                        checked={formData.is_featured}
                        onCheckedChange={(checked) => 
                          setFormData(prev => ({ ...prev, is_featured: !!checked }))}
                      />
                      <Label htmlFor="is_featured">Featured Flash Sale</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Product/Service Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Select Products & Services</CardTitle>
                  <Badge variant="secondary">
                    {formData.selectedItems.length} items selected
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {availableItems.map(item => {
                      const isSelected = formData.selectedItems.some(i => i.id === item.id);
                      const salePrice = calculateSalePrice(item.price);
                      
                      return (
                        <div key={item.id} className="flex items-center justify-between p-3 border rounded">
                          <div className="flex items-center space-x-3">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => handleItemToggle(item, !!checked)}
                            />
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <Badge variant={item.type === 'product' ? 'default' : 'secondary'}>
                                {item.type}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-red-600">
                                {formatPrice(salePrice)}
                              </span>
                              <span className="text-sm text-muted-foreground line-through">
                                {formatPrice(item.price)}
                              </span>
                            </div>
                            <p className="text-xs text-green-600">
                              Save {formatPrice(item.price - salePrice)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {formData.selectedItems.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Select products or services for your flash sale</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Selected Items Preview */}
              {formData.selectedItems.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Flash Sale Preview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {formData.selectedItems.map(item => (
                        <div key={item.id} className="border rounded-lg p-4 relative">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => handleItemToggle(
                              { id: item.id, type: item.type, name: item.name, price: item.original_price },
                              false
                            )}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          
                          <div className="space-y-2">
                            <Badge className="bg-red-500 text-white text-xs">
                              {formData.discount_type === 'percentage' 
                                ? `${formData.discount_value}%`
                                : `${formData.discount_value} KES`
                              } OFF
                            </Badge>
                            <h4 className="font-medium text-sm">{item.name}</h4>
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-red-600">
                                  {formatPrice(item.sale_price)}
                                </span>
                                <span className="text-sm text-muted-foreground line-through">
                                  {formatPrice(item.original_price)}
                                </span>
                              </div>
                              <p className="text-xs text-green-600">
                                Save {formatPrice(item.original_price - item.sale_price)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Submit */}
              <div className="flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting || formData.selectedItems.length === 0}
                >
                  {isSubmitting ? 'Creating...' : 'Create Flash Sale'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Existing Flash Sales */}
      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-8">Loading flash sales...</div>
        ) : flashSales.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Flash Sales Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first flash sale to boost sales with limited-time offers
              </p>
              <Button onClick={() => setOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Flash Sale
              </Button>
            </CardContent>
          </Card>
        ) : (
          flashSales.map(sale => (
            <Card key={sale.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{sale.title}</h3>
                      {sale.is_featured && (
                        <Badge className="bg-red-500 text-white">Featured</Badge>
                      )}
                      <Badge variant={sale.status === 'active' ? 'default' : 'secondary'}>
                        {sale.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{sale.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(sale.start_date).toLocaleDateString()} - {new Date(sale.end_date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Percent className="h-3 w-3" />
                        {sale.discount_value}{sale.discount_type === 'percentage' ? '%' : ' KES'} OFF
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm text-muted-foreground">
                      {sale.items?.length || 0} items
                    </p>
                    {sale.stock_remaining && (
                      <p className="text-sm font-medium">
                        {sale.stock_remaining} left
                      </p>
                    )}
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
