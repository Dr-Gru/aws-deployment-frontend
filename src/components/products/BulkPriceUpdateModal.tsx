import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ManufacturerProduct } from '@/services';

interface BulkPriceUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ManufacturerProduct[];
  onUpdate: (updates: { productId: string; newPrice: number }[]) => Promise<boolean>;
}

export const BulkPriceUpdateModal = ({
  isOpen,
  onClose,
  products,
  onUpdate,
}: BulkPriceUpdateModalProps) => {
  const [priceUpdates, setPriceUpdates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  const handlePriceUpdate = (productId: string, price: number) => {
    setPriceUpdates(prev => ({
      ...prev,
      [productId]: price
    }));
  };

  const handleSubmit = async () => {
    const updates = Object.entries(priceUpdates)
      .filter(([_, price]) => price > 0)
      .map(([productId, newPrice]) => ({
        productId,
        newPrice
      }));

    if (updates.length === 0) {
      return;
    }

    setLoading(true);
    const success = await onUpdate(updates);
    
    if (success) {
      setPriceUpdates({});
      onClose();
    }
    setLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Price Update</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Product Price Updates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Update Product Prices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        SKU: {product.sku || 'N/A'} • Current: KES {product.price}
                      </p>
                    </div>
                    <div className="w-32">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="New price"
                        value={priceUpdates[product.id] || ''}
                        onChange={(e) => handlePriceUpdate(product.id, Number(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          {Object.keys(priceUpdates).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Update Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {Object.keys(priceUpdates).length} products will be updated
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
              disabled={Object.keys(priceUpdates).length === 0 || loading}
            >
              {loading ? 'Updating...' : `Update ${Object.keys(priceUpdates).length} Products`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};