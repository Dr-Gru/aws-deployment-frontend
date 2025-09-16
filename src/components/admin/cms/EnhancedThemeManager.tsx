import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, Monitor, Sun, Moon, Save, RotateCcw, Eye, EyeOff, DollarSign } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { useToast } from '@/hooks/use-toast';
import { useThemeApplication } from '@/hooks/useThemeApplication';
import { useCurrencies } from '@/hooks/useCurrencies';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { useCurrency } from '@/hooks/useCurrency';
import { LogoManager } from './LogoManager';

const COLOR_PRESETS = {
  default: {
    primary_color: 'hsl(222.2, 84%, 4.9%)',
    secondary_color: 'hsl(210, 40%, 98%)',
    accent_color: 'hsl(222.2, 84%, 4.9%)',
  },
  purple: {
    primary_color: 'hsl(272, 81%, 49%)',
    secondary_color: 'hsl(270, 100%, 98%)',
    accent_color: 'hsl(272, 81%, 49%)',
  },
  blue: {
    primary_color: 'hsl(214, 95%, 56%)',
    secondary_color: 'hsl(214, 100%, 97%)',
    accent_color: 'hsl(214, 95%, 56%)',
  },
  green: {
    primary_color: 'hsl(142, 76%, 36%)',
    secondary_color: 'hsl(138, 76%, 97%)',
    accent_color: 'hsl(142, 76%, 36%)',
  },
  rose: {
    primary_color: 'hsl(346, 77%, 49%)',
    secondary_color: 'hsl(355, 100%, 97%)',
    accent_color: 'hsl(346, 77%, 49%)',
  },
};

const FONT_SIZE_PRESETS = [
  { value: '12px', label: 'Small (12px)' },
  { value: '14px', label: 'Medium (14px)' },
  { value: '16px', label: 'Large (16px)' },
  { value: '18px', label: 'Extra Large (18px)' },
];

const BORDER_RADIUS_PRESETS = [
  { value: '0rem', label: 'None (0rem)' },
  { value: '0.25rem', label: 'Small (0.25rem)' },
  { value: '0.5rem', label: 'Medium (0.5rem)' },
  { value: '0.75rem', label: 'Large (0.75rem)' },
  { value: '1rem', label: 'Extra Large (1rem)' },
];

export const EnhancedThemeManager = () => {
  const { themeSettings, updateThemeSetting, loading } = useCMS();
  const { currencies, loading: currenciesLoading } = useCurrencies();
  const { updateSetting: updateCMSSetting, getSetting } = useCMSSettings();
  const { refreshCurrency } = useCurrency();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState<Record<string, string>>({});
  const [previewMode, setPreviewMode] = useState(false);
  
  // Apply theme changes in real-time
  useThemeApplication();

  const getSettingValue = (key: string): string => {
    // Handle currency setting from cms_settings
    if (key === 'default_currency') {
      return getSetting(key) || 'USD';
    }
    
    // Handle other settings from cms_theme_settings
    if (changes[key]) return changes[key];
    if (!themeSettings || !Array.isArray(themeSettings)) return '';
    const setting = themeSettings.find(s => s.settingKey === key);
    return setting?.settingValue || '';
  };

  const updateSetting = async (key: string, value: string) => {
    // Handle currency setting separately since it's stored in cms_settings, not cms_theme_settings
    if (key === 'default_currency') {
      try {
        setSaving(true);
        await updateCMSSetting(key, value);
        await refreshCurrency(); // Immediate refresh of currency context
        toast({
          title: "Currency Updated",
          description: `Currency changed to ${value} and applied globally`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to update currency",
          variant: "destructive",
        });
      } finally {
        setSaving(false);
      }
      return;
    }

    // For other theme settings, use the existing logic
    setChanges(prev => ({ ...prev, [key]: value }));
    
    // Apply changes immediately in preview mode
    if (previewMode) {
      applyPreviewChange(key, value);
    }
  };

  const applyPreviewChange = (key: string, value: string) => {
    const root = document.documentElement;
    
    switch (key) {
      case 'primary_color':
        const primaryHsl = convertToHsl(value);
        if (primaryHsl) root.style.setProperty('--primary', primaryHsl);
        break;
      case 'secondary_color':
        const secondaryHsl = convertToHsl(value);
        if (secondaryHsl) root.style.setProperty('--secondary', secondaryHsl);
        break;
      case 'accent_color':
        const accentHsl = convertToHsl(value);
        if (accentHsl) root.style.setProperty('--accent', accentHsl);
        break;
      case 'font_size_base':
        root.style.setProperty('--font-size-base', value);
        document.body.style.fontSize = value;
        break;
      case 'border_radius':
        root.style.setProperty('--radius', value);
        break;
      case 'theme_mode':
        if (value === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        break;
    }
  };

  const convertToHsl = (color: string): string | null => {
    if (!color) return null;
    
    if (color.startsWith('hsl(')) {
      const match = color.match(/hsl\(([^)]+)\)/);
      return match ? match[1] : null;
    }
    
    if (color.startsWith('#')) {
      return hexToHsl(color);
    }
    
    return null;
  };

  const hexToHsl = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return `${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
  };

  const hslToHex = (hsl: string): string => {
    if (hsl.startsWith('#')) return hsl;
    
    const match = hsl.match(/(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)%,\s*(\d+(?:\.\d+)?)%/);
    if (!match) return '#000000';
    
    const h = parseFloat(match[1]) / 360;
    const s = parseFloat(match[2]) / 100;
    const l = parseFloat(match[3]) / 100;
    
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    
    const toHex = (c: number) => {
      const hex = Math.round(c * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  const applyColorPreset = (presetName: string) => {
    const preset = COLOR_PRESETS[presetName as keyof typeof COLOR_PRESETS];
    if (preset) {
      const newChanges = { ...changes, ...preset };
      setChanges(newChanges);
      
      if (previewMode) {
        Object.entries(preset).forEach(([key, value]) => {
          applyPreviewChange(key, value);
        });
      }
    }
  };

  const saveAllChanges = async () => {
    setSaving(true);
    
    try {
      for (const [key, value] of Object.entries(changes)) {
        await updateThemeSetting(key, value);
      }
      
      setChanges({});
      setPreviewMode(false);
      toast({
        title: "Theme Updated",
        description: "Your theme changes have been saved and applied globally",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save theme changes",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const resetChanges = () => {
    setChanges({});
    setPreviewMode(false);
    // Reset preview changes
    window.location.reload();
  };

  const togglePreview = () => {
    if (previewMode) {
      // Disable preview - reload to reset
      window.location.reload();
    } else {
      // Enable preview - apply current changes
      setPreviewMode(true);
      Object.entries(changes).forEach(([key, value]) => {
        applyPreviewChange(key, value);
      });
    }
  };

  const hasUnsavedChanges = Object.keys(changes).length > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading theme settings...</div>
      </div>
    );
  }

  const renderColorPicker = (key: string, label: string, description?: string) => {
    const currentValue = getSettingValue(key);
    const hexValue = currentValue.startsWith('#') ? currentValue : hslToHex(currentValue);
    
    return (
      <div className="space-y-2">
        <Label htmlFor={key}>{label}</Label>
        <div className="flex items-center gap-2">
          <Input
            id={key}
            type="color"
            value={hexValue}
            onChange={(e) => updateSetting(key, e.target.value)}
            className="w-12 h-10 p-1 border rounded"
          />
          <Input
            value={currentValue}
            onChange={(e) => updateSetting(key, e.target.value)}
            placeholder="hsl(0, 0%, 0%) or #000000"
            className="flex-1"
          />
        </div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Branding & Theme</h2>
          <p className="text-muted-foreground">
            Customize your brand identity and platform appearance
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={togglePreview}
                className={previewMode ? 'bg-blue-50 border-blue-200' : ''}
              >
                {previewMode ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                {previewMode ? 'Exit Preview' : 'Preview'}
              </Button>
              <Button variant="outline" onClick={resetChanges}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button onClick={saveAllChanges} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {previewMode && (
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
              <Eye className="h-4 w-4" />
              <span className="text-sm font-medium">
                Preview Mode Active - Changes are visible but not saved yet
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {hasUnsavedChanges && !previewMode && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <Monitor className="h-4 w-4" />
              <span className="text-sm font-medium">
                You have unsaved changes. Use Preview to see changes or Save to apply them globally.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="theme" className="space-y-6">
        <TabsList>
          <TabsTrigger value="theme">Theme Settings</TabsTrigger>
          <TabsTrigger value="currency">Currency Settings</TabsTrigger>
          <TabsTrigger value="logos">Logo Management</TabsTrigger>
        </TabsList>

        <TabsContent value="theme" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Color Scheme
                </CardTitle>
                <CardDescription>
                  Customize the primary colors used throughout the platform
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Color Presets</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {Object.entries(COLOR_PRESETS).map(([name, colors]) => (
                      <button
                        key={name}
                        onClick={() => applyColorPreset(name)}
                        className="flex flex-col items-center gap-1 p-2 rounded border hover:bg-accent transition-colors"
                      >
                        <div 
                          className="w-6 h-6 rounded border" 
                          style={{ backgroundColor: colors.primary_color }}
                        />
                        <span className="text-xs capitalize">{name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {renderColorPicker(
                  'primary_color', 
                  'Primary Color', 
                  'Main brand color used for buttons, links, and highlights'
                )}
                
                {renderColorPicker(
                  'secondary_color', 
                  'Secondary Color', 
                  'Background and neutral elements'
                )}
                
                {renderColorPicker(
                  'accent_color', 
                  'Accent Color', 
                  'Hover states and special highlights'
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Typography & Layout
                </CardTitle>
                <CardDescription>
                  Configure font sizes, spacing, and visual layout elements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="font-size">Base Font Size</Label>
                  <Select 
                    value={getSettingValue('font_size_base')} 
                    onValueChange={(value) => updateSetting('font_size_base', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_SIZE_PRESETS.map((preset) => (
                        <SelectItem key={preset.value} value={preset.value}>
                          {preset.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="border-radius">Border Radius</Label>
                  <Select 
                    value={getSettingValue('border_radius')} 
                    onValueChange={(value) => updateSetting('border_radius', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BORDER_RADIUS_PRESETS.map((preset) => (
                        <SelectItem key={preset.value} value={preset.value}>
                          {preset.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="theme-mode">Theme Mode</Label>
                  <Select 
                    value={getSettingValue('theme_mode')} 
                    onValueChange={(value) => updateSetting('theme_mode', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">
                        <div className="flex items-center gap-2">
                          <Sun className="h-4 w-4" />
                          Light Mode
                        </div>
                      </SelectItem>
                      <SelectItem value="dark">
                        <div className="flex items-center gap-2">
                          <Moon className="h-4 w-4" />
                          Dark Mode
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Current Theme Settings</CardTitle>
              <CardDescription>
                Overview of all active theme configurations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-3">
                {themeSettings && themeSettings.length > 0 ? themeSettings.map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{setting.settingKey.replace(/_/g, ' ')}</h4>
                      <p className="text-xs text-muted-foreground">
                        {changes[setting.settingKey] || setting.settingValue}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {setting.settingType}
                    </Badge>
                    {changes[setting.settingKey] && (
                      <Badge variant="destructive" className="text-xs ml-1">
                        Modified
                      </Badge>
                    )}
                  </div>
                )) : (
                  <div className="col-span-3 text-center py-8">
                    <p className="text-muted-foreground">No theme settings found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="currency" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Global Currency Settings
              </CardTitle>
              <CardDescription>
                Configure the default currency for your platform's pricing, commissions, and transactions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="default-currency">Default Currency</Label>
                <Select 
                  value={getSettingValue('default_currency') || 'USD'} 
                  onValueChange={(value) => updateSetting('default_currency', value)}
                  disabled={currenciesLoading || saving}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select default currency" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {currencies.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm bg-muted px-1 rounded">
                            {currency.symbol}
                          </span>
                          <span className="font-medium">{currency.code}</span>
                          <span className="text-muted-foreground">- {currency.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  This currency will be used across the platform for:
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                  <li>• Product and service pricing</li>
                  <li>• Commission calculations</li>
                  <li>• Order totals and checkout</li>
                  <li>• Payment processing</li>
                  <li>• Financial reporting</li>
                </ul>
              </div>
              
              {getSettingValue('default_currency') && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium text-sm mb-2">Current Selection</h4>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg bg-background px-2 py-1 rounded">
                      {currencies.find(c => c.code === getSettingValue('default_currency'))?.symbol}
                    </span>
                    <div>
                      <p className="font-medium">{getSettingValue('default_currency')}</p>
                      <p className="text-sm text-muted-foreground">
                        {currencies.find(c => c.code === getSettingValue('default_currency'))?.name}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logos">
          <LogoManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};