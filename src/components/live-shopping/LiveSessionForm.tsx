import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { CreateLiveSessionData, LiveShoppingSession } from '@/hooks/useLiveShoppingSessions';
import { useProducts } from '@/hooks/useProducts';

interface LiveSessionFormProps {
  session?: LiveShoppingSession;
  onSubmit: (data: CreateLiveSessionData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const LiveSessionForm = ({ session, onSubmit, onCancel, isLoading = false }: LiveSessionFormProps) => {
  const [formData, setFormData] = useState<CreateLiveSessionData>({
    title: '',
    description: '',
    scheduled_start: '',
    product_ids: [],
    max_viewers: 100,
  });

  const { products, fetchProducts } = useProducts();

  useEffect(() => {
    // Fetch user's products for selection
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (session) {
      setFormData({
        title: session.title,
        description: session.description || '',
        scheduled_start: new Date(session.scheduled_start).toISOString().slice(0, 16),
        product_ids: session.product_ids || [],
        max_viewers: session.max_viewers || 100,
      });
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      scheduled_start: new Date(formData.scheduled_start).toISOString(),
    };
    
    await onSubmit(submitData);
  };

  const handleProductToggle = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      product_ids: prev.product_ids?.includes(productId)
        ? prev.product_ids.filter(id => id !== productId)
        : [...(prev.product_ids || []), productId]
    }));
  };

  const removeProduct = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      product_ids: prev.product_ids?.filter(id => id !== productId) || []
    }));
  };

  const selectedProducts = products.filter(p => formData.product_ids?.includes(p.id));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{session ? 'Edit Live Session' : 'Create Live Session'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Session Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Winter Fashion Collection Launch"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe what viewers can expect from this live session..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduled_start">Scheduled Start Time</Label>
            <Input
              id="scheduled_start"
              type="datetime-local"
              value={formData.scheduled_start}
              onChange={(e) => setFormData(prev => ({ ...prev, scheduled_start: e.target.value }))}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="max_viewers">Maximum Viewers</Label>
            <Input
              id="max_viewers"
              type="number"
              value={formData.max_viewers}
              onChange={(e) => setFormData(prev => ({ ...prev, max_viewers: parseInt(e.target.value) || 100 }))}
              min={1}
              max={10000}
            />
          </div>

          <div className="space-y-4">
            <Label>Featured Products</Label>
            
            {selectedProducts.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Selected products:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedProducts.map(product => (
                    <Badge key={product.id} variant="secondary" className="flex items-center gap-1">
                      {product.name}
                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        className="ml-1 hover:bg-muted-foreground/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-48 overflow-y-auto space-y-2 border rounded-md p-3">
              {products.length === 0 ? (
                <p className="text-sm text-muted-foreground">No products available. Create some products first.</p>
              ) : (
                products.map(product => (
                  <div key={product.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={product.id}
                      checked={formData.product_ids?.includes(product.id) || false}
                      onCheckedChange={() => handleProductToggle(product.id)}
                    />
                    <label htmlFor={product.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1">
                      <div className="flex items-center justify-between">
                        <span>{product.name}</span>
                        <span className="text-muted-foreground">${product.price}</span>
                      </div>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? 'Saving...' : (session ? 'Update Session' : 'Create Session')}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};