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
  
  console.log('DynamicLogo render:', { type, themeSettings, loading });
  
  const getLogoUrl = () => {
    const setting = themeSettings.find(s => s.setting_key === type);
    let logoUrl = setting?.setting_value || '';
    
    console.log('Theme setting found:', setting);
    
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
    
    console.log('Final logo URL:', logoUrl);
    return logoUrl;
  };

  // If still loading CMS data, show default logo
  if (loading) {
    return (
      <img
        src={logoImage}
        alt={alt}
        width={250}
        height={67}
        className={`object-contain ${className}`}
        style={{ maxWidth: '250px', height: 'auto' }}
      />
    );
  }

  const logoUrl = getLogoUrl();
  
  if (!logoUrl) {
    // Fallback to text logo
    return (
      <div className={`font-bold text-xl ${className}`}>
        Urembo Hub
      </div>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={alt}
      width={250}
      height={67}
      className={`object-contain ${className}`}
      style={{ maxWidth: '250px', height: 'auto' }}
      onError={(e) => {
        console.log('Logo failed to load, showing text fallback');
        // Hide broken image and show text fallback
        e.currentTarget.style.display = 'none';
        const textFallback = document.createElement('div');
        textFallback.className = `font-bold text-xl ${className}`;
        textFallback.textContent = 'Urembo Hub';
        e.currentTarget.parentNode?.appendChild(textFallback);
      }}
    />
  );
};