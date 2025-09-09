import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ManufacturerProduct } from '@/services';

interface InventorySyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ManufacturerProduct[];
  onUpdate: (updates: { productId: string; newStock: number }[]) => Promise<boolean>;
}

export const InventorySyncModal = ({
  isOpen,
  onClose,
  products,
  onUpdate,
}: InventorySyncModalProps) => {
  const [stockUpdates, setStockUpdates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  const handleStockUpdate = (productId: string, stock: number) => {
    setStockUpdates(prev => ({
      ...prev,
      [productId]: stock
    }));
  };

  const handleSubmit = async () => {
    const updates = Object.entries(stockUpdates)
      .filter(([_, stock]) => stock >= 0)
      .map(([productId, newStock]) => ({
        productId,
        newStock
      }));

    if (updates.length === 0) {
      toast({
        title: "No Changes",
        description: "Please make at least one stock update",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const success = await onUpdate(updates);
    
    if (success) {
      setStockUpdates({});
      onClose();
    }
    setLoading(false);
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Stock Updates</DialogTitle>
        </DialogHeader>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Edit className="mr-2 h-5 w-5" />
              Stock Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {products.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      SKU: {product.sku || 'N/A'} • Current Stock: {product.stockQuantity}
                    </p>
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      min="0"
                      placeholder="New stock"
                      value={stockUpdates[product.id] || ''}
                      onChange={(e) => handleStockUpdate(product.id, parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end mt-4">
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'Updating...' : 'Update Stock'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};