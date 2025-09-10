import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Product } from "@/services";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useProductCategories } from "@/hooks/useProductCategories";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, Upload, X } from 'lucide-react';

interface ManufacturerProductEditModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (productId: string, updates: Partial<Product>) => Promise<boolean>;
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
    categoryId: '',
    subcategoryId: '',
    stockQuantity: 0,
    qcStatus: 'pending' as 'pending' | 'passed' | 'rejected',
    sku: '',
    tags: [] as string[],
    imageUrl: ''
  });
  const [tagsInput, setTagsInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { currency, formatPrice } = useGlobalCurrency();
  const { categories, getCategoriesByLevel } = useProductCategories();
  const { userProfile } = useAuth();
  
  // Get subcategories (level 2)
  const subcategories = getCategoriesByLevel(2);

  // Simple, reliable initialization function
  const initializeForm = useCallback(() => {
    if (!product) return;
    
    const newFormData = {
      name: product.name || '',
      description: product.description || '',
      price: Number(product.price) || 0,
      categoryId: product.categoryId || '',
      subcategoryId: product.subcategoryId || '',
      stockQuantity: Number(product.stockQuantity) || 0,
      qcStatus: (product.qcStatus || 'pending') as 'pending' | 'passed' | 'rejected',
      sku: product.sku || '',
      tags: product.tags || [],
      imageUrl: product.imageUrl || ''
    };
    
    setFormData(newFormData);
    setTagsInput((product.tags || []).join(', '));
    setImageUrl(product.imageUrl || '');
  }, [product]);

  // Initialize form when modal opens with product
  useEffect(() => {
    if (product && open) {
      initializeForm();
    } else if (!open) {
      // Reset form when modal closes
      setFormData({
        name: '',
        description: '',
        price: 0,
        categoryId: '',
        subcategoryId: '',
        stockQuantity: 0,
        qcStatus: 'pending',
        sku: '',
        tags: [],
        imageUrl: ''
      });
      setTagsInput('');
      setImageUrl('');
    }
  }, [product, open, initializeForm]);

  // Fallback: Initialize form if it's empty but product exists
  if (product && open && formData.name === '' && product.name) {
    initializeForm();
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;


    setLoading(true);
    try {
      const tagsArray = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      
      // Prepare the update payload with all form data
      const updatePayload = { 
        name: formData.name,
        description: formData.description,
        price: formData.price,
        categoryId: formData.categoryId,
        subcategoryId: formData.subcategoryId || null, // Include subcategory
        stockQuantity: formData.stockQuantity,
        qcStatus: formData.qcStatus, // Explicitly include QC status
        sku: formData.sku,
        currency,
        tags: tagsArray,
        imageUrl: imageUrl
      };
      
      const success = await onUpdate(product.id, updatePayload);
      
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

  const getQCBadge = (qcStatus: string) => {
    switch (qcStatus) {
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

  console.log('📊 ManufacturerProductEditModal data:', { product });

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
                value={formData.stockQuantity || ''}
                onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select 
                key={`category-${product.id}`} 
                value={formData.categoryId || ""} 
                onValueChange={(value) => setFormData({ ...formData, categoryId: value, subcategoryId: '' })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Current value: {categories.find(cat => cat.id === formData.categoryId)?.name || 'None selected'}
              </p>
            </div>

            <div>
              <Label htmlFor="subcategory">Subcategory</Label>
              <Select 
                key={`subcategory-${product.id}`}
                value={formData.subcategoryId || ""} 
                onValueChange={(value) => setFormData({ ...formData, subcategoryId: value })}
                disabled={!formData.categoryId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={formData.categoryId ? "Select a subcategory" : "Select a category first"} />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  {subcategories
                    .filter(sub => sub.parentId === formData.categoryId)
                    .map((subcategory) => (
                      <SelectItem key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Current value: {subcategories.find(sub => sub.id === formData.subcategoryId)?.name || 'None selected'}
                {formData.categoryId && (
                  <span className="block">
                    Available subcategories: {subcategories.filter(sub => sub.parentId === formData.categoryId).length}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Only show QC Status for manufacturers */}
          {userProfile?.role === 'manufacturer' && (
            <div>
              <Label htmlFor="qc_status">QC Status</Label>
              <div className="flex items-center space-x-2">
                <Select 
                  value={formData.qcStatus} 
                  onValueChange={(value: 'pending' | 'passed' | 'rejected') => {
                    setFormData({ ...formData, qcStatus: value });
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
                {getQCBadge(formData.qcStatus)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Current status: {formData.qcStatus}
              </p>
            </div>
          )}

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