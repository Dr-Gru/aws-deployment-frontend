import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Edit } from 'lucide-react';
import { ManufacturerProduct } from '@/hooks/useManufacturerProducts';
import { toast } from '@/hooks/use-toast';

interface InventorySyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ManufacturerProduct[];
  onUpdate: (updates: { product_id: string; stock_quantity: number }[]) => Promise<boolean>;
}

export const InventorySyncModal = ({
  isOpen,
  onClose,
  products,
  onUpdate,
}: InventorySyncModalProps) => {
  const [manualUpdates, setManualUpdates] = useState<Record<string, number>>({});
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleManualUpdate = (productId: string, quantity: number) => {
    setManualUpdates(prev => ({
      ...prev,
      [productId]: quantity
    }));
  };

  const handleManualSubmit = async () => {
    const updates = Object.entries(manualUpdates).map(([product_id, stock_quantity]) => ({
      product_id,
      stock_quantity
    }));

    if (updates.length === 0) {
      toast({
        title: "No Changes",
        description: "Please make at least one stock update",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const success = await onUpdate(updates);
    
    if (success) {
      setManualUpdates({});
      onClose();
    }
    setLoading(false);
  };

  const handleCsvUpload = async () => {
    if (!csvFile) {
      toast({
        title: "No File Selected",
        description: "Please select a CSV file to upload",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const text = await csvFile.text();
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].toLowerCase().split(',');
      
      const skuIndex = headers.findIndex(h => h.includes('sku'));
      const stockIndex = headers.findIndex(h => h.includes('stock') || h.includes('quantity'));

      if (skuIndex === -1 || stockIndex === -1) {
        throw new Error('CSV must contain SKU and Stock/Quantity columns');
      }

      const updates: { product_id: string; stock_quantity: number }[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        const sku = values[skuIndex]?.trim();
        const stock = parseInt(values[stockIndex]?.trim());

        if (sku && !isNaN(stock)) {
          const product = products.find(p => p.sku === sku);
          if (product) {
            updates.push({
              product_id: product.id,
              stock_quantity: stock
            });
          }
        }
      }

      if (updates.length === 0) {
        throw new Error('No matching products found in CSV');
      }

      const success = await onUpdate(updates);
      
      if (success) {
        setCsvFile(null);
        onClose();
      }
    } catch (error) {
      console.error('Error processing CSV:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process CSV file",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const generateCsvTemplate = () => {
    const csvContent = 'SKU,Stock Quantity\n' + 
      products.slice(0, 5).map(p => `${p.sku || `SAMPLE-${p.id.slice(0, 6)}`},${p.stock_quantity}`).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'inventory_sync_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Inventory Sync</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="manual" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Manual Updates</TabsTrigger>
            <TabsTrigger value="csv">CSV Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="manual" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Edit className="mr-2 h-5 w-5" />
                  Manual Stock Updates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {products.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          SKU: {product.sku || 'N/A'} • Current Stock: {product.stock_quantity}
                        </p>
                      </div>
                      <div className="w-24">
                        <Input
                          type="number"
                          placeholder="New stock"
                          value={manualUpdates[product.id] || ''}
                          onChange={(e) => handleManualUpdate(product.id, parseInt(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-end mt-4">
                  <Button onClick={handleManualSubmit} disabled={loading}>
                    {loading ? 'Updating...' : 'Update Stock'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="csv" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="mr-2 h-5 w-5" />
                  CSV Upload
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="csvFile">Upload CSV File</Label>
                  <Input
                    id="csvFile"
                    type="file"
                    accept=".csv"
                    onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                    className="mt-1"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    CSV should contain SKU and Stock Quantity columns
                  </p>
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" onClick={generateCsvTemplate}>
                    Download Template
                  </Button>
                  <Button 
                    onClick={handleCsvUpload} 
                    disabled={!csvFile || loading}
                  >
                    {loading ? 'Processing...' : 'Upload & Sync'}
                  </Button>
                </div>

                <div className="text-sm text-muted-foreground space-y-1">
                  <p><strong>CSV Format Requirements:</strong></p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Must contain 'SKU' and 'Stock' or 'Quantity' columns</li>
                    <li>SKUs must match existing products</li>
                    <li>Stock values must be valid numbers</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};