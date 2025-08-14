import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ManufacturerProduct } from "@/hooks/useManufacturerProducts";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useProductCategories } from "@/hooks/useProductCategories";
import { toast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface ManufacturerProductEditModalProps {
  product: ManufacturerProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (productId: string, updates: Partial<ManufacturerProduct>) => Promise<boolean>;
  onProductUpdated?: () => void;
}

export const ManufacturerProductEditModal = ({ 
  product, 
  open, 
  onOpenChange, 
  onUpdate,
  onProductUpdated 
}: ManufacturerProductEditModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
    subcategory: '',
    stock_quantity: 0,
    qc_status: 'pending' as 'pending' | 'passed' | 'rejected',
    sku: '',
    tags: [] as string[]
  });
  const [tagsInput, setTagsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { currency, formatPrice } = useGlobalCurrency();
  const { categories, getCategoriesByLevel } = useProductCategories();
  
  // Get subcategories (level 2)
  const subcategories = getCategoriesByLevel(2);

  useEffect(() => {
    if (product && open) {
      // Set form data immediately when product and open are available
      const newFormData = {
        name: product.name || '',
        description: product.description || '',
        price: product.price || 0,
        category: product.category || '',
        subcategory: product.subcategory || '', // Now we properly load the stored subcategory
        stock_quantity: product.stock_quantity || 0,
        qc_status: (product.qc_status || 'pending') as 'pending' | 'passed' | 'rejected',
        sku: product.sku || '',
        tags: product.tags || []
      };
      console.log('Setting initial form data from product:', newFormData);
      setFormData(newFormData);
      setTagsInput((product.tags || []).join(', '));
    }
  }, [product?.id, open]); // REMOVED categories and subcategories dependencies that were causing re-renders

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    console.log('=== FORM SUBMIT DEBUG ===');
    console.log('Form data before submit:', formData);
    console.log('Product being updated:', product);

    setLoading(true);
    try {
      const tagsArray = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      
      // Prepare the update payload with all form data
      const updatePayload = { 
        name: formData.name,
        description: formData.description,
        price: formData.price,
        category: formData.category,
        subcategory: formData.subcategory || null, // Include subcategory
        stock_quantity: formData.stock_quantity,
        qc_status: formData.qc_status, // Explicitly include QC status
        sku: formData.sku,
        currency,
        tags: tagsArray
      };
      
      console.log('=== UPDATE PAYLOAD ===');
      console.log('Payload being sent to update function:', updatePayload);
      console.log('QC Status in payload:', updatePayload.qc_status);
      
      const success = await onUpdate(product.id, updatePayload);
      
      console.log('=== UPDATE RESULT ===');
      console.log('Update function returned:', success);
      
      if (success) {
        toast({
          title: "Product Updated",
          description: "Product details have been updated successfully",
        });
        onProductUpdated?.();
        onOpenChange(false);
      } else {
        // Show more specific error when update fails
        toast({
          title: "Update Failed",
          description: "You may not have permission to update this product, or there was a database error.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Product update error:', error);
      toast({
        title: "Error",
        description: "Failed to update product. Please check your permissions and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getQCBadge = (qc_status: string) => {
    switch (qc_status) {
      case 'passed':
        return <Badge variant="default" className="bg-green-100 text-green-800">
          <CheckCircle className="mr-1 h-3 w-3" />
          Passed
        </Badge>;
      case 'rejected':
        return <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>;
      case 'pending':
      default:
        return <Badge variant="outline" className="text-yellow-600">
          <Clock className="mr-1 h-3 w-3" />
          Pending
        </Badge>;
    }
  };

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
          <DialogDescription>Update product information, QC status, and other details</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g., PROD-001"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Price ({currency})</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Price will be displayed as: {formData.price > 0 ? formatPrice(formData.price) : formatPrice(0)}
              </p>
            </div>

            <div>
              <Label htmlFor="stock">Stock Quantity</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value, subcategory: '' })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="subcategory">Subcategory</Label>
              <Select 
                value={formData.subcategory || ""} 
                onValueChange={(value) => setFormData({ ...formData, subcategory: value })}
                disabled={!formData.category}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a subcategory" />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  {subcategories
                    .filter(sub => {
                      const parentCategory = categories.find(cat => cat.name === formData.category);
                      return parentCategory ? sub.parent_id === parentCategory.id : false;
                    })
                    .map((subcategory) => (
                      <SelectItem key={subcategory.id} value={subcategory.name}>
                        {subcategory.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Current value: {formData.subcategory || 'None selected'}
              </p>
            </div>
          </div>

          <div>
            <Label htmlFor="qc_status">QC Status</Label>
            <div className="flex items-center space-x-2">
              <Select 
                value={formData.qc_status} 
                onValueChange={(value: 'pending' | 'passed' | 'rejected') => {
                  console.log('QC Status dropdown changed to:', value);
                  setFormData({ ...formData, qc_status: value });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select QC status" />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              {getQCBadge(formData.qc_status)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Current status: {formData.qc_status}
            </p>
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="tag1, tag2, tag3"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Separate tags with commas
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Product'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};