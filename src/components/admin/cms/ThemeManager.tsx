import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Palette, Monitor, Sun, Moon, Save, RotateCcw, DollarSign } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { useToast } from '@/hooks/use-toast';
import { useCurrencies } from '@/hooks/useCurrencies';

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

export const ThemeManager = () => {
  const { themeSettings, updateThemeSetting } = useCMS();
  const { currencies, loading: currenciesLoading } = useCurrencies();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState<Record<string, string>>({});

  const getSettingValue = (key: string) => {
    if (changes[key] !== undefined) return changes[key];
    const setting = themeSettings.find(s => s.setting_key === key);
    return setting?.setting_value || '';
  };

  const updateSetting = (key: string, value: string) => {
    setChanges(prev => ({ ...prev, [key]: value }));
  };

  const applyColorPreset = (presetName: string) => {
    const preset = COLOR_PRESETS[presetName as keyof typeof COLOR_PRESETS];
    if (preset) {
      setChanges(prev => ({ ...prev, ...preset }));
    }
  };

  const saveAllChanges = async () => {
    setSaving(true);
    
    try {
      for (const [key, value] of Object.entries(changes)) {
        await updateThemeSetting(key, value);
      }
      
      setChanges({});
      toast({
        title: "Theme Updated",
        description: "Your theme changes have been saved successfully",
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
  };

  const hasUnsavedChanges = Object.keys(changes).length > 0;

  const renderColorPicker = (key: string, label: string, description?: string) => (
    <div className="space-y-2">
      <Label htmlFor={key}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={key}
          type="color"
          value={getSettingValue(key)}
          onChange={(e) => updateSetting(key, e.target.value)}
          className="w-12 h-10 p-1 border rounded"
        />
        <Input
          value={getSettingValue(key)}
          onChange={(e) => updateSetting(key, e.target.value)}
          placeholder="hsl(0, 0%, 0%)"
          className="flex-1"
        />
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Theme Customization</h2>
          <p className="text-muted-foreground">
            Customize colors, typography, and visual elements across the platform
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <>
              <Button variant="outline" onClick={resetChanges}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button onClick={saveAllChanges} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </>
          )}
        </div>
      </div>

      {hasUnsavedChanges && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-orange-800">
              <Monitor className="h-4 w-4" />
              <span className="text-sm font-medium">
                You have unsaved changes. Save to apply them across the platform.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Currency Settings
            </CardTitle>
            <CardDescription>
              Configure global currency for prices, commissions, and transactions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="default-currency">Default Currency</Label>
              <Select 
                value={getSettingValue('default_currency') || 'USD'} 
                onValueChange={(value) => updateSetting('default_currency', value)}
                disabled={currenciesLoading}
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
                        <span>{currency.code}</span>
                        <span className="text-muted-foreground">- {currency.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                This currency will be used across the platform for pricing, commissions, and transactions
              </p>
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
            {themeSettings.map((setting) => (
              <div key={setting.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{setting.setting_key.replace(/_/g, ' ')}</h4>
                  <p className="text-xs text-muted-foreground">
                    {changes[setting.setting_key] || setting.setting_value}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {setting.setting_type}
                </Badge>
                {changes[setting.setting_key] && (
                  <Badge variant="destructive" className="text-xs ml-1">
                    Modified
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};