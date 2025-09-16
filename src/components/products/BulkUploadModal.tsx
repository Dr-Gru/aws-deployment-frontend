import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, AlertCircle, CheckCircle, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { productsService, CreateProductData } from '@/services';
import { useAuth } from '@/contexts/AuthContext';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
  value: string;
}

interface CsvProduct {
  name?: string;
  sku?: string;
  price?: string;
  stockQuantity?: string;
  description?: string;
  qcStatus?: string;
  tags?: string[];
}

export const BulkUploadModal = ({ isOpen, onClose, onSuccess }: BulkUploadModalProps) => {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [successCount, setSuccessCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const { user, userProfile } = useAuth();


  const validateProduct = (product: CsvProduct, rowIndex: number): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    if (!product.name?.trim()) {
      errors.push({
        row: rowIndex,
        field: 'name',
        message: 'Product name is required',
        value: product.name || ''
      });
    }
    
    if (!product.price || isNaN(parseFloat(product.price)) || parseFloat(product.price) <= 0) {
      errors.push({
        row: rowIndex,
        field: 'price',
        message: 'Price must be a valid number greater than 0',
        value: product.price || ''
      });
    }
    
    if (!product.stockQuantity || isNaN(parseInt(product.stockQuantity)) || parseInt(product.stockQuantity) < 0) {
      errors.push({
        row: rowIndex,
        field: 'stockQuantity',
        message: 'Stock quantity must be a valid number greater than or equal to 0',
        value: product.stockQuantity || ''
      });
    }
    
    // Only validate QC Status for manufacturers
    if (userProfile?.role === 'manufacturer' && product.qcStatus && !['pending', 'passed', 'rejected'].includes(product.qcStatus)) {
      errors.push({
        row: rowIndex,
        field: 'qcStatus',
        message: 'QC status must be pending, passed, or rejected',
        value: product.qcStatus || ''
      });
    }
    
    return errors;
  };

  const processCsvFile = async (file: File) => {
    return new Promise<CsvProduct[]>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter(line => line.trim());
          
          if (lines.length === 0) {
            reject(new Error('CSV file is empty'));
            return;
          }
          
          const headers = lines[0].split(',').map(h => h.trim());
          const products = [];
          
          // Column mapping from CSV headers to product properties
          const columnMapping: { [key: string]: string } = {
            'Product Name': 'name',
            'SKU': 'sku',
            'Price': 'price',
            'Stock': 'stockQuantity',
            'Description': 'description',
            'Tags (comma-separated)': 'tags'
          };

          // Only include QC Status mapping for manufacturers
          if (userProfile?.role === 'manufacturer') {
            columnMapping['QC Status (pending/passed)'] = 'qcStatus';
          }
          
          // Skip the first row after header (index 1) since it contains sample data
          for (let i = 2; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, '')); // Remove quotes
            const product: CsvProduct = {};
            
            headers.forEach((header, index) => {
              const mappedField = columnMapping[header];
              if (mappedField && values[index]) {
                if (mappedField === 'tags') {
                  // Handle tags as array
                  product[mappedField] = values[index].split(',').map(tag => tag.trim()).filter(tag => tag);
                } else {
                  product[mappedField] = values[index];
                }
              }
            });
            
            if (Object.values(product).some(value => value)) {
              products.push(product);
            }
          }
          
          resolve(products);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const handleUpload = async () => {
    if (!csvFile) {
      toast({
        title: "No File Selected",
        description: "Please select a CSV file to upload",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to upload products",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setProgress(0);
    setValidationErrors([]);
    setSuccessCount(0);
    setErrorCount(0);

    try {
      const products = await processCsvFile(csvFile);
      
      if (products.length === 0) {
        throw new Error('No valid products found in CSV');
      }

      // Validate all products first
      const allErrors: ValidationError[] = [];
      products.forEach((product, index) => {
        const errors = validateProduct(product, index + 3); // +3 because row 1 is headers, row 2 is sample data, rows are 1-indexed
        allErrors.push(...errors);
      });

      if (allErrors.length > 0) {
        setValidationErrors(allErrors);
        toast({
          title: "Validation Errors",
          description: `Found ${allErrors.length} validation errors. Please review and fix them.`,
          variant: "destructive",
        });
        setUploading(false);
        return;
      }

      // Upload products using productsService
      let successCount = 0;
      let errorCount = 0;

      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        setProgress(((i + 1) / products.length) * 100);

        try {
          const productData: CreateProductData = {
            name: product.name.trim(),
            description: product.description?.trim() || '',
            price: parseFloat(product.price),
            currency: 'KES', // Default currency
            stockQuantity: parseInt(product.stockQuantity),
            sku: product.sku?.trim() || '',
            tags: product.tags || []
          };

          // Only include QC Status for manufacturers
          if (userProfile?.role === 'manufacturer') {
            productData.qcStatus = product.qcStatus || 'pending';
          }

          const response = await productsService.createProduct(productData);

          if (!response.success) {
            throw new Error(response.error || 'Failed to create product');
          }

          successCount++;
        } catch (error) {
          console.error(`Error uploading product ${i + 1}:`, error);
          errorCount++;
        }
      }

      setSuccessCount(successCount);
      setErrorCount(errorCount);

      if (successCount > 0) {
        toast({
          title: "Upload Complete",
          description: `Successfully uploaded ${successCount} products${errorCount > 0 ? ` (${errorCount} failed)` : ''}`,
        });
        onSuccess();
      }

      if (errorCount > 0) {
        toast({
          title: "Some Products Failed",
          description: `${errorCount} products failed to upload. Please check the data and try again.`,
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Error processing CSV:', error);
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to process CSV file",
        variant: "destructive",
      });
    }

    setUploading(false);
  };

  const resetUpload = () => {
    setCsvFile(null);
    setProgress(0);
    setValidationErrors([]);
    setSuccessCount(0);
    setErrorCount(0);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Product Upload</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* File Upload Section */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="csvFile">Select CSV File</Label>
              <Input
                id="csvFile"
                type="file"
                accept=".csv"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="mt-1"
                disabled={uploading}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Upload a CSV file with your product data. Required columns: Product Name, Price, Stock. Optional: SKU, Description{userProfile?.role === 'manufacturer' ? ', QC Status' : ''}, Tags
              </p>
            </div>

            <div className="flex space-x-2">
              <Button onClick={handleUpload} disabled={!csvFile || uploading}>
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload Products'}
              </Button>
              {(successCount > 0 || errorCount > 0) && (
                <Button variant="outline" onClick={resetUpload}>
                  <X className="mr-2 h-4 w-4" />
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uploading products...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}

          {/* Upload Results */}
          {(successCount > 0 || errorCount > 0) && !uploading && (
            <div className="space-y-2">
              {successCount > 0 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Successfully uploaded {successCount} products
                  </AlertDescription>
                </Alert>
              )}
              {errorCount > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {errorCount} products failed to upload
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-destructive">Validation Errors:</h4>
              <div className="max-h-40 overflow-y-auto border rounded-lg p-3">
                {validationErrors.slice(0, 10).map((error, index) => (
                  <div key={index} className="text-sm text-destructive mb-1">
                    Row {error.row}, {error.field}: {error.message} (Value: "{error.value}")
                  </div>
                ))}
                {validationErrors.length > 10 && (
                  <div className="text-sm text-muted-foreground">
                    ... and {validationErrors.length - 10} more errors
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CSV Format Requirements */}
          <div className="text-sm text-muted-foreground space-y-2">
            <h4 className="font-medium text-foreground">CSV Format Requirements:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Required columns:</strong> Product Name, Price, Stock</li>
              <li><strong>Optional columns:</strong> SKU, Description{userProfile?.role === 'manufacturer' ? ', QC Status (pending/passed)' : ''}, Tags (comma-separated)</li>
              <li><strong>Price:</strong> Must be a valid decimal number greater than 0</li>
              <li><strong>Stock:</strong> Must be a whole number 0 or greater</li>
              <li><strong>Product Name:</strong> Cannot be empty</li>
              {userProfile?.role === 'manufacturer' && (
                <li><strong>QC Status:</strong> Must be pending, passed, or rejected (defaults to pending if not specified)</li>
              )}
              <li><strong>Tags:</strong> Comma-separated list of tags</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};