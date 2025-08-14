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
      // Find the subcategory name from the product's category relationship
      let subcategoryName = '';
      if (product.category) {
        const parentCategory = categories.find(cat => cat.name === product.category);
        if (parentCategory) {
          // Look for a subcategory that might match - this is a fallback
          // In a real scenario, we'd store subcategory ID in the product
          const relatedSubcategories = subcategories.filter(sub => sub.parent_id === parentCategory.id);
          if (relatedSubcategories.length > 0) {
            // For now, we can't automatically determine the subcategory without it being stored
            // This will be empty and the user will need to re-select
            subcategoryName = '';
          }
        }
      }
      
      // Set form data immediately when product and open are available
      const newFormData = {
        name: product.name || '',
        description: product.description || '',
        price: product.price || 0,
        category: product.category || '',
        subcategory: subcategoryName,
        stock_quantity: product.stock_quantity || 0,
        qc_status: (product.qc_status || 'pending') as 'pending' | 'passed' | 'rejected',
        sku: product.sku || '',
        tags: product.tags || []
      };
      setFormData(newFormData);
      setTagsInput((product.tags || []).join(', '));
    }
  }, [product?.id, open, categories, subcategories]); // Added dependencies for category lookups

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    setLoading(true);
    try {
      const tagsArray = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      const success = await onUpdate(product.id, { 
        ...formData, 
        currency,
        tags: tagsArray
      });
      if (success) {
        toast({
          title: "Product Updated",
          description: "Product details have been updated successfully",
        });
        onProductUpdated?.();
        onOpenChange(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update product",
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
                value={formData.subcategory} 
                onValueChange={(value) => setFormData({ ...formData, subcategory: value })}
                disabled={!formData.category}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a subcategory" />
                </SelectTrigger>
                <SelectContent>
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
            </div>
          </div>

          <div>
            <Label htmlFor="qc_status">QC Status</Label>
            <div className="flex items-center space-x-2">
              <Select value={formData.qc_status} onValueChange={(value: 'pending' | 'passed' | 'rejected') => setFormData({ ...formData, qc_status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select QC status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              {getQCBadge(formData.qc_status)}
            </div>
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