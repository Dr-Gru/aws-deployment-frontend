import React from 'react';
import { useCMS } from '@/hooks/useCMS';
import logoImage from '@/assets/logo.png';

interface DynamicLogoProps {
  type: 'main_logo' | 'sticky_logo' | 'mobile_logo' | 'footer_logo';
  className?: string;
  alt?: string;
}

export const DynamicLogo: React.FC<DynamicLogoProps> = ({ 
  type, 
  className = '', 
  alt = 'Logo' 
}) => {
  const { themeSettings, loading } = useCMS();
  
  console.log('DynamicLogo Debug:', { 
    type, 
    loading, 
    themeSettingsLength: themeSettings.length,
    themeSettings: themeSettings.map(s => ({ key: s.setting_key, hasValue: !!s.setting_value }))
  });
  
  const getLogoUrl = () => {
    const setting = themeSettings.find(s => s.setting_key === type);
    let logoUrl = setting?.setting_value || '';
    
    // Fallback logic
    if (!logoUrl && type !== 'main_logo') {
      // Try to fallback to main logo for other types
      const mainLogoSetting = themeSettings.find(s => s.setting_key === 'main_logo');
      logoUrl = mainLogoSetting?.setting_value || '';
    }
    
    // If still no URL from CMS, use default logo
    if (!logoUrl) {
      logoUrl = logoImage;
    }
    
    return logoUrl;
  };

  const logoUrl = getLogoUrl();

  return (
    <img
      src={logoUrl}
      alt={alt}
      className={`object-contain ${className}`}
      onError={(e) => {
        console.log('Logo failed to load, falling back to default');
        // On error, fall back to default logo instead of text
        e.currentTarget.src = logoImage;
      }}
    />
  );
};