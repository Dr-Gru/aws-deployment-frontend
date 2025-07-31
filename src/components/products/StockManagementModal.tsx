import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, Minus, RotateCcw } from "lucide-react";
import { Product, useProducts } from "@/hooks/useProducts";
import { toast } from "@/hooks/use-toast";

interface StockManagementModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStockUpdated?: () => void;
}

export const StockManagementModal = ({ product, open, onOpenChange, onStockUpdated }: StockManagementModalProps) => {
  const [newStock, setNewStock] = useState(0);
  const [adjustmentType, setAdjustmentType] = useState<'set' | 'add' | 'subtract'>('set');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const { updateProduct } = useProducts();

  if (!product) return null;

  const handleStockUpdate = async () => {
    if (newStock < 0) {
      toast({
        title: "Invalid Stock",
        description: "Stock quantity cannot be negative",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      let finalStock = newStock;
      
      if (adjustmentType === 'add') {
        finalStock = product.stock_quantity + newStock;
      } else if (adjustmentType === 'subtract') {
        finalStock = Math.max(0, product.stock_quantity - newStock);
      }

      const success = await updateProduct(product.id, {
        stock_quantity: finalStock
      });

      if (success) {
        toast({
          title: "Stock Updated",
          description: `Stock quantity updated to ${finalStock}`,
        });
        onStockUpdated?.();
        onOpenChange(false);
        setNewStock(0);
        setReason('');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update stock",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: 'Out of Stock', variant: 'destructive' as const };
    if (stock < 10) return { label: 'Low Stock', variant: 'secondary' as const };
    return { label: 'In Stock', variant: 'default' as const };
  };

  const currentStatus = getStockStatus(product.stock_quantity);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Stock</DialogTitle>
          <DialogDescription>Update inventory levels for {product.name}</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Current Stock Info */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <Package className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Current Stock</p>
                <p className="text-sm text-muted-foreground">{product.name}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">{product.stock_quantity}</p>
              <Badge variant={currentStatus.variant} className="text-xs">
                {currentStatus.label}
              </Badge>
            </div>
          </div>

          {/* Stock Adjustment Type */}
          <div>
            <Label className="text-sm font-medium">Adjustment Type</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <Button
                variant={adjustmentType === 'set' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAdjustmentType('set')}
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Set
              </Button>
              <Button
                variant={adjustmentType === 'add' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAdjustmentType('add')}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add
              </Button>
              <Button
                variant={adjustmentType === 'subtract' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAdjustmentType('subtract')}
              >
                <Minus className="h-3 w-3 mr-1" />
                Remove
              </Button>
            </div>
          </div>

          {/* Stock Quantity Input */}
          <div>
            <Label htmlFor="stock-quantity">
              {adjustmentType === 'set' ? 'New Stock Quantity' : 
               adjustmentType === 'add' ? 'Quantity to Add' : 'Quantity to Remove'}
            </Label>
            <Input
              id="stock-quantity"
              type="number"
              min="0"
              value={newStock}
              onChange={(e) => setNewStock(Number(e.target.value))}
              placeholder="Enter quantity"
              className="mt-1"
            />
          </div>

          {/* Preview */}
          {newStock > 0 && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Result:</p>
              <p className="font-medium">
                {adjustmentType === 'set' 
                  ? `Stock will be set to ${newStock}`
                  : adjustmentType === 'add'
                  ? `Stock will be ${product.stock_quantity + newStock} (${product.stock_quantity} + ${newStock})`
                  : `Stock will be ${Math.max(0, product.stock_quantity - newStock)} (${product.stock_quantity} - ${newStock})`
                }
              </p>
            </div>
          )}

          {/* Reason (Optional) */}
          <div>
            <Label htmlFor="reason">Reason (Optional)</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Inventory count, Damaged goods, etc."
              className="mt-1"
              rows={2}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleStockUpdate} disabled={loading || newStock <= 0}>
            {loading ? 'Updating...' : 'Update Stock'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};