import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Trash2, AlertTriangle, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  stock_quantity: number;
  is_active: boolean;
  category: string;
  image_url: string;
  manufacturer_id?: string;
  retailer_id?: string;
  created_by_role: 'manufacturer' | 'retailer' | 'vendor' | 'client' | 'admin';
  created_at: string;
}

export const ProductDeletionManager = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery({
    queryKey: ['manufacturer-products', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('manufacturer_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Product[];
    },
    enabled: !!user?.id
  });

  const deleteMutation = useMutation({
    mutationFn: async (productId: string) => {
      // Use soft delete instead of hard delete for consistency
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', productId)
        .or(`manufacturer_id.eq.${user?.id},retailer_id.eq.${user?.id}`); // Allow both manufacturer and retailer to delete
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manufacturer-products'] });
      toast.success('Product deleted successfully');
      setSelectedProduct(null);
    },
    onError: (error) => {
      toast.error(`Failed to delete product: ${error.message}`);
    }
  });

  const filteredProducts = products?.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteProduct = () => {
    if (selectedProduct) {
      deleteMutation.mutate(selectedProduct.id);
    }
  };

  if (isLoading) {
    return <div className="p-6">Loading your products...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Product Management</h2>
        <Badge variant="outline" className="flex items-center gap-2">
          {products?.length || 0} Products
        </Badge>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredProducts?.map((product) => (
          <Card key={product.id} className="relative">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {product.description}
                  </p>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setSelectedProduct(product)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-destructive" />
                        Delete Product
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="bg-destructive/10 p-4 rounded-lg">
                        <p className="text-sm text-destructive font-medium mb-2">
                          Warning: This action cannot be undone!
                        </p>
                        <p className="text-sm text-muted-foreground">
                          You are about to permanently delete "{selectedProduct?.name}". 
                          This will remove the product from all listings and cannot be recovered.
                        </p>
                      </div>
                      
                      {selectedProduct && (
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">Product:</span>
                            <span className="text-sm">{selectedProduct.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">Price:</span>
                            <span className="text-sm">
                              {selectedProduct.currency} {selectedProduct.price}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">Stock:</span>
                            <span className="text-sm">{selectedProduct.stock_quantity}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">Status:</span>
                            <Badge variant={selectedProduct.is_active ? "default" : "secondary"}>
                              {selectedProduct.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2 justify-end">
                        <DialogTrigger asChild>
                          <Button variant="outline">Cancel</Button>
                        </DialogTrigger>
                        <Button
                          onClick={handleDeleteProduct}
                          disabled={deleteMutation.isPending}
                          variant="destructive"
                        >
                          {deleteMutation.isPending ? 'Deleting...' : 'Delete Product'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Price:</span>
                  <span className="text-sm">{product.currency} {product.price}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Stock:</span>
                  <span className="text-sm">{product.stock_quantity}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Category:</span>
                  <span className="text-sm">{product.category || 'Uncategorized'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge variant={product.is_active ? "default" : "secondary"}>
                    {product.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  Created: {new Date(product.created_at).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts?.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          {searchTerm 
            ? "No products found matching your search criteria."
            : "No products found. Create your first product to get started."
          }
        </div>
      )}
    </div>
  );
};