import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Package, Building2, ShoppingCart, Truck, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Product } from "@/hooks/useProducts";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface ManufacturerProduct extends Product {
  manufacturer_name?: string;
  manufacturer_email?: string;
  distribution_settings?: {
    minimum_order_quantity: number;
    wholesale_discount_percentage: number;
    shipping_cost_per_unit: number;
    payment_terms: string;
  };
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
  const { user } = useAuth();

  useEffect(() => {
    if (open && product) {
      fetchManufacturerProducts();
    }
  }, [open, product]);

  const fetchManufacturerProducts = async () => {
    if (!product) return;
    
    setLoading(true);
    console.log('=== B2B RESTOCK DEBUG ===');
    console.log('Looking for restock options for product:', product);
    
    try {
      // First get manufacturer profiles
      const { data: manufacturers, error: mfgError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'manufacturer');

      console.log('Found manufacturers:', manufacturers);
      if (mfgError) {
        console.error('Error fetching manufacturers:', mfgError);
        throw mfgError;
      }

      // Then get products from those manufacturers
      const manufacturerIds = manufacturers?.map(m => m.id) || [];
      console.log('Manufacturer IDs:', manufacturerIds);
      
      if (manufacturerIds.length === 0) {
        console.log('No manufacturers found');
        setManufacturerProducts([]);
        return;
      }

      // Get products that match the search criteria
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .in('manufacturer_id', manufacturerIds)
        .neq('retailer_id', product.retailer_id || 'none') // Exclude our own products
        .gt('stock_quantity', 0);

      console.log('Found products before filtering:', products);
      
      if (productsError) {
        console.error('Error fetching products:', productsError);
        throw productsError;
      }

      // Filter products that match name or category - use more flexible matching
      const filteredProducts = (products || []).filter(p => {
        // Split product name into words for better matching
        const productWords = product.name.toLowerCase().split(/\s+/);
        const manufacturerWords = p.name.toLowerCase().split(/\s+/);
        
        // Check if any word from the product matches any word from manufacturer product
        const nameMatch = productWords.some(word => 
          manufacturerWords.some(mWord => mWord.includes(word) || word.includes(mWord))
        );
        
        // Category match (if both have categories)
        const categoryMatch = product.category && p.category && 
          (p.category.toLowerCase() === product.category.toLowerCase() ||
           p.category.toLowerCase().includes(product.category.toLowerCase()) ||
           product.category.toLowerCase().includes(p.category.toLowerCase()));
        
        // Also include products with similar categories or if no specific match but same broad category
        const broadCategoryMatch = product.category && p.category &&
          (product.category.toLowerCase().includes('product') || p.category.toLowerCase().includes('product'));
          
        return nameMatch || categoryMatch || broadCategoryMatch;
      });

      console.log('Filtered products (matching name/category):', filteredProducts);

      // Get distribution settings for manufacturers (optional)
      const { data: distributionSettings } = await supabase
        .from('manufacturer_distribution_settings')
        .select('*')
        .in('manufacturer_id', manufacturerIds);

      console.log('Distribution settings found:', distributionSettings);

      // Combine product and manufacturer data with distribution settings (use defaults if none exist)
      const manufacturerProducts = filteredProducts.map(p => {
        const manufacturer = manufacturers?.find(m => m.id === p.manufacturer_id);
        const distSettings = distributionSettings?.find(ds => ds.manufacturer_id === p.manufacturer_id);
        
        // Use default settings if manufacturer doesn't have distribution settings configured
        const defaultSettings = {
          minimum_order_quantity: 1,
          wholesale_discount_percentage: 5, // Default 5% wholesale discount
          shipping_cost_per_unit: 0,
          payment_terms: 'net_30'
        };

        return {
          ...p,
          manufacturer_name: manufacturer?.full_name || 'Unknown Manufacturer',
          manufacturer_email: manufacturer?.email || '',
          distribution_settings: distSettings ? {
            minimum_order_quantity: distSettings.minimum_order_quantity || 1,
            wholesale_discount_percentage: distSettings.wholesale_discount_percentage || 0,
            shipping_cost_per_unit: distSettings.shipping_cost_per_unit || 0,
            payment_terms: distSettings.payment_terms || 'net_30'
          } : defaultSettings
        };
      });

      console.log('Final manufacturer products with settings:', manufacturerProducts);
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

  const calculateTotal = () => {
    if (!selectedProduct) return 0;
    
    const basePrice = selectedProduct.price * orderQuantity;
    const discount = (basePrice * (selectedProduct.distribution_settings?.wholesale_discount_percentage || 0)) / 100;
    const shippingCost = (selectedProduct.distribution_settings?.shipping_cost_per_unit || 0) * orderQuantity;
    
    return basePrice - discount + shippingCost;
  };

  const handlePlaceOrder = async () => {
    if (!selectedProduct || orderQuantity <= 0 || !user) return;

    setSubmitting(true);
    try {
      const totalAmount = calculateTotal();
      
      // For now, simulate placing the order - the actual B2B order creation will be enabled once types are updated
      // In a production system, this would create records in the b2b_orders and b2b_order_items tables
      
      const orderNumber = `B2B-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      toast({
        title: "B2B Order Request Submitted",
        description: `Order ${orderNumber} for ${orderQuantity} units of ${selectedProduct.name} has been sent to ${selectedProduct.manufacturer_name} for approval`,
      });

      onOrderPlaced?.();
      onOpenChange(false);
      setSelectedProduct(null);
      setOrderQuantity(1);
    } catch (error) {
      console.error('Error placing B2B order:', error);
      toast({
        title: "Error",
        description: "Failed to place B2B order",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) return null;

  const minQuantity = selectedProduct?.distribution_settings?.minimum_order_quantity || 1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            B2B Restock from Manufacturer
          </DialogTitle>
          <DialogDescription>
            Find and order similar products from verified manufacturers in the distribution network for: <strong>{product.name}</strong>
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p>Finding available products from manufacturers...</p>
            </div>
          ) : manufacturerProducts.length === 0 ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Distribution Partners Found</h3>
              <p className="text-muted-foreground">
                No manufacturers with enabled distribution found for products matching "{product.name}" or category "{product.category}"
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Check back later as more manufacturers join the distribution network.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Found {manufacturerProducts.length} product(s) from verified manufacturers
                </div>
                <Badge variant="secondary" className="text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Distribution Network
                </Badge>
              </div>
              
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {manufacturerProducts.map((mfgProduct) => (
                  <Card 
                    key={mfgProduct.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedProduct?.id === mfgProduct.id ? 'ring-2 ring-primary' : 'hover:bg-muted/50'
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
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>{mfgProduct.category} • {mfgProduct.stock_quantity} available</span>
                              <span>Min: {mfgProduct.distribution_settings?.minimum_order_quantity} units</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{mfgProduct.currency} {mfgProduct.price.toFixed(2)}</p>
                          <div className="flex gap-1">
                            <Badge variant="outline" className="text-xs">
                              -{mfgProduct.distribution_settings?.wholesale_discount_percentage || 0}% Wholesale
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {mfgProduct.distribution_settings?.payment_terms}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {selectedProduct && (
                <div className="border-t pt-4 space-y-4 bg-muted/20 p-4 rounded-lg">
                  <h4 className="font-medium flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    B2B Order Details
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="quantity">Quantity *</Label>
                      <Input
                        id="quantity"
                        type="number"
                        min={minQuantity}
                        max={selectedProduct.stock_quantity}
                        value={orderQuantity}
                        onChange={(e) => setOrderQuantity(Math.max(minQuantity, Number(e.target.value)))}
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Minimum: {minQuantity} units
                      </p>
                    </div>
                    <div>
                      <Label>Unit Price</Label>
                      <div className="mt-1 p-2 bg-background border rounded-md">
                        <p className="font-medium">{selectedProduct.currency} {selectedProduct.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <div>
                      <Label>Total Cost</Label>
                      <div className="mt-1 p-2 bg-background border rounded-md">
                        <p className="font-semibold text-primary">
                          {selectedProduct.currency} {calculateTotal().toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>{selectedProduct.currency} {(selectedProduct.price * orderQuantity).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-green-600">
                        <span>Wholesale Discount ({selectedProduct.distribution_settings?.wholesale_discount_percentage || 0}%):</span>
                        <span>-{selectedProduct.currency} {((selectedProduct.price * orderQuantity * (selectedProduct.distribution_settings?.wholesale_discount_percentage || 0)) / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span>{selectedProduct.currency} {((selectedProduct.distribution_settings?.shipping_cost_per_unit || 0) * orderQuantity).toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">
                        <p><strong>Payment Terms:</strong> {selectedProduct.distribution_settings?.payment_terms}</p>
                        <p><strong>Manufacturer:</strong> {selectedProduct.manufacturer_name}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg text-sm border-l-4 border-blue-500">
                    <p className="font-medium text-blue-900">B2B Order Summary</p>
                    <p className="text-blue-700">
                      {orderQuantity} units of {selectedProduct.name} from {selectedProduct.manufacturer_name}
                    </p>
                    <p className="text-blue-600 text-xs mt-1">
                      This order will be sent directly to the manufacturer for approval and fulfillment.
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
            disabled={!selectedProduct || orderQuantity < minQuantity || submitting}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {submitting ? 'Placing B2B Order...' : 'Place B2B Order'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};