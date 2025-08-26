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
  const { themeSettings } = useCMS();
  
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