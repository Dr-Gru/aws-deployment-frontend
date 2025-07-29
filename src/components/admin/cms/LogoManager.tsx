import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, Image as ImageIcon, Trash2, Eye } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { useToast } from '@/hooks/use-toast';

const LOGO_TYPES = [
  {
    key: 'main_logo',
    label: 'Main Logo',
    description: 'Primary logo displayed in desktop header',
    recommended: '200x60px'
  },
  {
    key: 'sticky_logo',
    label: 'Sticky Header Logo',
    description: 'Logo for sticky/scrolled header (optional)',
    recommended: '150x45px'
  },
  {
    key: 'mobile_logo',
    label: 'Mobile Logo',
    description: 'Logo for mobile devices (optional)',
    recommended: '120x40px'
  },
  {
    key: 'footer_logo',
    label: 'Footer Logo',
    description: 'Logo displayed in the footer',
    recommended: '150x50px'
  }
];

export const LogoManager = () => {
  const { themeSettings, updateThemeSetting, uploadImage } = useCMS();
  const { toast } = useToast();
  const [uploading, setUploading] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState<string | null>(null);

  const getLogoUrl = (logoType: string) => {
    const setting = themeSettings.find(s => s.setting_key === logoType);
    return setting?.setting_value || '';
  };

  const handleFileUpload = async (logoType: string, file: File) => {
    setUploading(logoType);
    
    try {
      const imageUrl = await uploadImage(file, 'logos');
      if (imageUrl) {
        await updateThemeSetting(logoType, imageUrl);
        toast({
          title: "Success",
          description: `${LOGO_TYPES.find(t => t.key === logoType)?.label} uploaded successfully`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload logo",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  const handleRemoveLogo = async (logoType: string) => {
    try {
      await updateThemeSetting(logoType, '');
      toast({
        title: "Success",
        description: `${LOGO_TYPES.find(t => t.key === logoType)?.label} removed successfully`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove logo",
        variant: "destructive",
      });
    }
  };

  const LogoCard = ({ logoType }: { logoType: typeof LOGO_TYPES[0] }) => {
    const logoUrl = getLogoUrl(logoType.key);
    const isUploading = uploading === logoType.key;

    return (
      <Card className="relative">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ImageIcon className="h-4 w-4" />
            {logoType.label}
          </CardTitle>
          <CardDescription className="text-xs">
            {logoType.description}
            <br />
            <span className="text-muted-foreground">Recommended: {logoType.recommended}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {logoUrl ? (
            <div className="space-y-3">
              <div className="relative border rounded-lg p-4 bg-gray-50 dark:bg-gray-900 flex items-center justify-center min-h-[80px]">
                <img
                  src={logoUrl}
                  alt={logoType.label}
                  className="max-h-16 max-w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewing(logoUrl)}
                  className="flex-1"
                >
                  <Eye className="h-3 w-3 mr-1" />
                  Preview
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveLogo(logoType.key)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
              <ImageIcon className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 mb-3">No logo uploaded</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor={`${logoType.key}-upload`}>
              Upload New Logo
            </Label>
            <div className="flex gap-2">
              <Input
                id={`${logoType.key}-upload`}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleFileUpload(logoType.key, file);
                  }
                }}
                disabled={isUploading}
                className="flex-1"
              />
              <Button size="sm" disabled={isUploading}>
                {isUploading ? (
                  'Uploading...'
                ) : (
                  <>
                    <Upload className="h-3 w-3 mr-1" />
                    Upload
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
        {logoUrl && (
          <Badge className="absolute top-2 right-2" variant="secondary">
            Active
          </Badge>
        )}
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Logo Management</h2>
        <p className="text-muted-foreground">
          Upload and manage logos that appear throughout the platform
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {LOGO_TYPES.map((logoType) => (
          <LogoCard key={logoType.key} logoType={logoType} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logo Usage Guidelines</CardTitle>
          <CardDescription>
            Best practices for logo uploads and usage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Format Requirements</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Supported formats: PNG, JPG, SVG</li>
                <li>• Transparent background recommended</li>
                <li>• High resolution for crisp display</li>
                <li>• SVG preferred for scalability</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Size Guidelines</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Main Logo: 200x60px (max height 60px)</li>
                <li>• Sticky Logo: 150x45px (compact version)</li>
                <li>• Mobile Logo: 120x40px (simplified)</li>
                <li>• Footer Logo: 150x50px (secondary display)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Modal */}
      {previewing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setPreviewing(null)}>
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg max-w-2xl max-h-[80vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Logo Preview</h3>
              <Button variant="outline" size="sm" onClick={() => setPreviewing(null)}>
                Close
              </Button>
            </div>
            <img
              src={previewing}
              alt="Logo Preview"
              className="max-w-full max-h-96 object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
};