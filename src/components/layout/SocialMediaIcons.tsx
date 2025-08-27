import React from 'react';
import { Facebook, Twitter, Instagram, Linkedin, Youtube, MessageCircle } from 'lucide-react';

interface SocialLink {
  platform: string;
  url: string;
  text: string;
}

interface SocialMediaIconsProps {
  links: SocialLink[];
  className?: string;
}

const getSocialIcon = (platform: string) => {
  const platformLower = platform.toLowerCase();
  
  if (platformLower.includes('facebook')) return Facebook;
  if (platformLower.includes('twitter') || platformLower.includes('x.com')) return Twitter;
  if (platformLower.includes('instagram')) return Instagram;
  if (platformLower.includes('linkedin')) return Linkedin;
  if (platformLower.includes('youtube')) return Youtube;
  if (platformLower.includes('whatsapp')) return MessageCircle;
  
  // Default icon for unknown platforms
  return MessageCircle;
  console.log("social media content", content);
};

export const SocialMediaIcons: React.FC<SocialMediaIconsProps> = ({ links, className = '' }) => {
  if (!links || links.length === 0) return null;

  return (
    <div className={`flex space-x-4 ${className}`}>
      {links.map((link, index) => {
        const IconComponent = getSocialIcon(link.url);
        
        return (
          <a
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-accent rounded-lg"
            aria-label={link.text || `Visit our ${link.platform || 'social media'}`}
          >
            <IconComponent className="h-5 w-5" />
          </a>
        );
      })}
    </div>
  );
};