import { useEffect } from 'react';
import { useCMS } from '@/hooks/useCMS';

export const useThemeApplication = () => {
  const { themeSettings } = useCMS();

  useEffect(() => {
    if (themeSettings.length === 0) return;

    // Apply theme settings to CSS variables
    const applyThemeSettings = () => {
      const root = document.documentElement;
      
      themeSettings.forEach(setting => {
        if (!setting.is_active) return;

        switch (setting.setting_key) {
          case 'primary_color':
            const primaryHsl = convertToHsl(setting.setting_value);
            if (primaryHsl) {
              root.style.setProperty('--primary', primaryHsl);
            }
            break;
          
          case 'secondary_color':
            const secondaryHsl = convertToHsl(setting.setting_value);
            if (secondaryHsl) {
              root.style.setProperty('--secondary', secondaryHsl);
            }
            break;
          
          case 'accent_color':
            const accentHsl = convertToHsl(setting.setting_value);
            if (accentHsl) {
              root.style.setProperty('--accent', accentHsl);
            }
            break;
          
          case 'font_size_base':
            root.style.setProperty('--font-size-base', setting.setting_value);
            document.body.style.fontSize = setting.setting_value;
            break;
          
          case 'border_radius':
            root.style.setProperty('--radius', setting.setting_value);
            break;
          
          case 'theme_mode':
            if (setting.setting_value === 'dark') {
              document.documentElement.classList.add('dark');
            } else {
              document.documentElement.classList.remove('dark');
            }
            break;
        }
      });
    };

    applyThemeSettings();
  }, [themeSettings]);

  // Convert color values to HSL format for CSS variables
  const convertToHsl = (color: string): string | null => {
    if (!color) return null;
    
    // If already in HSL format, extract values
    if (color.startsWith('hsl(')) {
      const match = color.match(/hsl\(([^)]+)\)/);
      return match ? match[1] : null;
    }
    
    // If hex format, convert to HSL
    if (color.startsWith('#')) {
      return hexToHsl(color);
    }
    
    return null;
  };

  // Convert hex to HSL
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

  return { convertToHsl };
};