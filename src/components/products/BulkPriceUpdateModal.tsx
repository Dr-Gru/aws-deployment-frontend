import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Percent } from 'lucide-react';
import { ManufacturerProduct } from '@/hooks/useManufacturerProducts';

interface BulkPriceUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ManufacturerProduct[];
  onUpdate: (updates: { product_ids: string[]; update_type: 'percentage' | 'fixed'; value: number }) => Promise<boolean>;
}

export const BulkPriceUpdateModal = ({
  isOpen,
  onClose,
  products,
  onUpdate,
}: BulkPriceUpdateModalProps) => {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [updateType, setUpdateType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const handleProductSelect = (productId: string, checked: boolean) => {
    if (checked) {
      setSelectedProducts(prev => [...prev, productId]);
    } else {
      setSelectedProducts(prev => prev.filter(id => id !== productId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProducts(products.map(p => p.id));
    } else {
      setSelectedProducts([]);
    }
  };

  const handleSubmit = async () => {
    if (selectedProducts.length === 0 || value === 0) return;

    setLoading(true);
    const success = await onUpdate({ 
      product_ids: selectedProducts, 
      update_type: updateType, 
      value 
    });
    
    if (success) {
      setSelectedProducts([]);
      setValue(0);
      onClose();
    }
    setLoading(false);
  };

  const calculateNewPrice = (currentPrice: number) => {
    if (updateType === 'percentage') {
      return currentPrice * (1 + value / 100);
    } else {
      return currentPrice + value;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Price Update</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Update Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Update Type</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={updateType}
                onValueChange={(value) => setUpdateType(value as 'percentage' | 'fixed')}
                className="flex space-x-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="percentage" id="percentage" />
                  <Label htmlFor="percentage" className="flex items-center">
                    <Percent className="mr-2 h-4 w-4" />
                    Percentage
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fixed" id="fixed" />
                  <Label htmlFor="fixed" className="flex items-center">
                    <DollarSign className="mr-2 h-4 w-4" />
                    Fixed Amount
                  </Label>
                </div>
              </RadioGroup>

              <div className="mt-4">
                <Label htmlFor="value">
                  {updateType === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
                </Label>
                <Input
                  id="value"
                  type="number"
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                  placeholder={updateType === 'percentage' ? 'e.g., 10 for 10%' : 'e.g., 5.00'}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Product Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                Select Products
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="selectAll"
                    checked={selectedProducts.length === products.length}
                    onCheckedChange={handleSelectAll}
                  />
                  <Label htmlFor="selectAll" className="text-sm">
                    Select All ({products.length})
                  </Label>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        id={product.id}
                        checked={selectedProducts.includes(product.id)}
                        onCheckedChange={(checked) => handleProductSelect(product.id, checked as boolean)}
                      />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          SKU: {product.sku || 'N/A'} • Current: ${product.price}
                        </p>
                      </div>
                    </div>
                    {selectedProducts.includes(product.id) && value !== 0 && (
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">New Price:</p>
                        <p className="font-medium text-green-600">
                          ${calculateNewPrice(product.price).toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          {selectedProducts.length > 0 && value !== 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Update Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {selectedProducts.length} products selected • 
                  {updateType === 'percentage' ? ` ${value}% increase` : ` $${value} increase`}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={selectedProducts.length === 0 || value === 0 || loading}
            >
              {loading ? 'Updating...' : `Update ${selectedProducts.length} Products`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};