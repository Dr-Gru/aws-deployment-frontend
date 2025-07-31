import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Package, Building2, ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Product } from "@/hooks/useProducts";
import { toast } from "@/hooks/use-toast";

interface ManufacturerProduct extends Product {
  manufacturer_name?: string;
  manufacturer_email?: string;
}

interface B2BRestockModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrderPlaced?: () => void;
}

export const B2BRestockModal = ({ product, open, onOpenChange, onOrderPlaced }: B2BRestockModalProps) => {
  const [manufacturerProducts, setManufacturerProducts] = useState<ManufacturerProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ManufacturerProduct | null>(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && product) {
      fetchManufacturerProducts();
    }
  }, [open, product]);

  const fetchManufacturerProducts = async () => {
    if (!product) return;
    
    setLoading(true);
    try {
      // First get manufacturer profiles
      const { data: manufacturers, error: mfgError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'manufacturer');

      if (mfgError) throw mfgError;

      // Then get products from those manufacturers
      const manufacturerIds = manufacturers?.map(m => m.id) || [];
      
      if (manufacturerIds.length === 0) {
        setManufacturerProducts([]);
        return;
      }

      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .in('retailer_id', manufacturerIds)
        .neq('retailer_id', product.retailer_id) // Exclude our own products
        .or(`name.ilike.%${product.name}%,category.ilike.%${product.category || ''}%`)
        .gt('stock_quantity', 0);

      if (productsError) throw productsError;

      // Combine product and manufacturer data
      const manufacturerProducts = (products || []).map(p => {
        const manufacturer = manufacturers?.find(m => m.id === p.retailer_id);
        return {
          ...p,
          manufacturer_name: manufacturer?.full_name || 'Unknown Manufacturer',
          manufacturer_email: manufacturer?.email || ''
        };
      });

      setManufacturerProducts(manufacturerProducts);
    } catch (error) {
      console.error('Error fetching manufacturer products:', error);
      toast({
        title: "Error",
        description: "Failed to load manufacturer products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedProduct || orderQuantity <= 0) return;

    setSubmitting(true);
    try {
      // Create a B2B order record (this would be a new table in a real implementation)
      const orderData = {
        retailer_id: product?.retailer_id,
        manufacturer_id: selectedProduct.retailer_id,
        product_id: selectedProduct.id,
        quantity: orderQuantity,
        unit_price: selectedProduct.price,
        total_amount: selectedProduct.price * orderQuantity,
        status: 'pending',
        order_type: 'b2b_restock'
      };

      // In a real implementation, you would insert this into an orders or b2b_orders table
      // For now, we'll just show a success message
      toast({
        title: "Order Placed",
        description: `Restock order for ${orderQuantity} units of ${selectedProduct.name} has been sent to ${selectedProduct.manufacturer_name}`,
      });

      onOrderPlaced?.();
      onOpenChange(false);
      setSelectedProduct(null);
      setOrderQuantity(1);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to place order",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Restock from Manufacturer</DialogTitle>
          <DialogDescription>
            Find and order similar products from manufacturers for: {product.name}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <p>Finding available products from manufacturers...</p>
            </div>
          ) : manufacturerProducts.length === 0 ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Products Found</h3>
              <p className="text-muted-foreground">
                No manufacturer products found matching "{product.name}" or category "{product.category}"
              </p>
            </div>
          ) : (
            <>
              <div className="text-sm text-muted-foreground">
                Found {manufacturerProducts.length} product(s) from manufacturers
              </div>
              
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {manufacturerProducts.map((mfgProduct) => (
                  <Card 
                    key={mfgProduct.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedProduct?.id === mfgProduct.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedProduct(mfgProduct)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                            {mfgProduct.image_url ? (
                              <img 
                                src={mfgProduct.image_url} 
                                alt={mfgProduct.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="h-6 w-6 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{mfgProduct.name}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Building2 className="h-3 w-3" />
                              {mfgProduct.manufacturer_name}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {mfgProduct.category} • {mfgProduct.stock_quantity} available
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{mfgProduct.currency} {mfgProduct.price.toFixed(2)}</p>
                          <Badge variant="outline" className="text-xs">
                            Wholesale
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {selectedProduct && (
                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-medium">Order Details</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="quantity">Quantity</Label>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        max={selectedProduct.stock_quantity}
                        value={orderQuantity}
                        onChange={(e) => setOrderQuantity(Number(e.target.value))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Total Cost</Label>
                      <div className="mt-1 p-2 bg-muted rounded-md">
                        <p className="font-semibold">
                          {selectedProduct.currency} {(selectedProduct.price * orderQuantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg text-sm">
                    <p className="font-medium text-blue-900">Order Summary</p>
                    <p className="text-blue-700">
                      {orderQuantity} units of {selectedProduct.name} from {selectedProduct.manufacturer_name}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button 
            onClick={handlePlaceOrder} 
            disabled={!selectedProduct || orderQuantity <= 0 || submitting}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {submitting ? 'Placing Order...' : 'Place Order'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};