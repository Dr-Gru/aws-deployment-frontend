import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ManufacturerProduct } from "@/hooks/useManufacturerProducts";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useProductCategories } from "@/hooks/useProductCategories";
import { toast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, Upload, X } from 'lucide-react';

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
    tags: [] as string[],
    image_url: ''
  });
  const [tagsInput, setTagsInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { currency, formatPrice } = useGlobalCurrency();
  const { categories, getCategoriesByLevel } = useProductCategories();
  
  // Get subcategories (level 2)
  const subcategories = getCategoriesByLevel(2);

  useEffect(() => {
    if (product && open) {
      console.log('Editing product:', product);
      // Set form data immediately when product and open are available
      const newFormData = {
        name: product.name || '',
        description: product.description || '',
        price: Number(product.price) || 0,
        category: (product.category || '').trim(), // Trim whitespace from category
        subcategory: (product.subcategory || '').trim(), // Trim subcategory too
        stock_quantity: Number(product.stock_quantity) || 0,
        qc_status: (product.qc_status || 'pending') as 'pending' | 'passed' | 'rejected',
        sku: product.sku || '',
        tags: product.tags || [],
        image_url: product.image_url || ''
      };
      console.log('Setting initial form data from product:', newFormData);
      setFormData(newFormData);
      setTagsInput((product.tags || []).join(', '));
      setImageUrl(product.image_url || '');
      console.log('🖼️ EXISTING MANUFACTURER PRODUCT IMAGE:', product.image_url);
      console.log('🔍 FORM DATA AFTER SETTING:', newFormData);
    } else if (!open) {
      // Reset form when modal closes
      console.log('⚠️ Modal closed, resetting form data');
      setFormData({
        name: '',
        description: '',
        price: 0,
        category: '',
        subcategory: '',
        stock_quantity: 0,
        qc_status: 'pending',
        sku: '',
        tags: [],
        image_url: ''
      });
      setTagsInput('');
      setImageUrl('');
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
        tags: tagsArray,
        image_url: imageUrl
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

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please log in to upload images",
          variant: "destructive",
        });
        return;
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(fileName);

      setImageUrl(publicUrl);
      console.log('🖼️ MANUFACTURER PRODUCT IMAGE UPLOADED:', publicUrl);
      
      toast({
        title: "Image uploaded",
        description: "Product image uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setImageUrl('');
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

  console.log('🎨 RENDERING FORM WITH:', {
    productId: product.id,
    formData,
    imageUrl,
    modalOpen: open
  });

  return (
    <Dialog key={product.id} open={open} onOpenChange={onOpenChange}>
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
                key={`name-${product.id}`}
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                key={`sku-${product.id}`}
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
              key={`description-${product.id}`}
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
                key={`price-${product.id}`}
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Price will be displayed as: {formData.price > 0 ? formatPrice(formData.price) : formatPrice(0)}
              </p>
            </div>

            <div>
              <Label htmlFor="stock">Stock Quantity</Label>
              <Input
                key={`stock-${product.id}`}
                id="stock"
                type="number"
                min="0"
                value={formData.stock_quantity || ''}
                onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select key={`category-${product.id}`} value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value, subcategory: '' })}>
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
                key={`subcategory-${product.id}`}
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

          {/* Product Image Upload */}
          <div>
            <Label>Product Image</Label>
            {imageUrl ? (
              <Card className="p-4 mt-2">
                <div className="relative">
                  <img 
                    src={imageUrl} 
                    alt="Product" 
                    className="w-full h-48 object-cover rounded"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={removeImage}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-8 border-dashed mt-2">
                <div className="text-center">
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Click to upload product image
                    </p>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload">
                      <Button type="button" variant="outline" asChild>
                        <span>Choose File</span>
                      </Button>
                    </label>
                  </div>
                </div>
              </Card>
            )}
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