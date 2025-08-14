import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRestockRequests } from '@/hooks/useRestockRequests';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';

interface RestockRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: {
    id: string;
    name: string;
    price: number;
    image_url?: string;
    manufacturer_id?: string;
  };
  onSuccess?: () => void;
}

export const RestockRequestModal = ({ 
  isOpen, 
  onClose, 
  product,
  onSuccess 
}: RestockRequestModalProps) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createRestockRequest } = useRestockRequests();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!product?.manufacturer_id) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const success = await createRestockRequest({
        manufacturer_id: product.manufacturer_id,
        product_id: product.id,
        requested_quantity: quantity,
        request_notes: notes,
      });

      if (success) {
        onSuccess?.();
        onClose();
        setQuantity(1);
        setNotes('');
      }
    } catch (error) {
      console.error('Error creating restock request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalAmount = product ? product.price * quantity : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Request Restock
          </DialogTitle>
          <DialogDescription>
            Send a restock request to the manufacturer for this product.
          </DialogDescription>
        </DialogHeader>

        {product && (
          <div className="space-y-4">
            {/* Product Info */}
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              {product.image_url && (
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="w-12 h-12 object-cover rounded"
                />
              )}
              <div className="flex-1">
                <h4 className="font-medium">{product.name}</h4>
                <p className="text-sm text-muted-foreground">
                  ${product.price.toFixed(2)} per unit
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity Requested</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Request Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any special requirements or notes for the manufacturer..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Order Summary */}
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Estimated Total:</span>
                  <span className="font-medium">${totalAmount.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Final price may vary based on manufacturer approval
                </p>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="flex-1">
                  {isSubmitting ? 'Sending Request...' : 'Send Request'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};