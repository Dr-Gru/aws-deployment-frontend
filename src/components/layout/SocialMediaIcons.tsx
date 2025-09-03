import React from 'react';
import { SiYoutube, SiX,SiFacebook, SiTiktok, SiTelegram, SiThreads, SiInstagram, SiLinkedin, SiWhatsapp } from "react-icons/si";
import { MessageCircle } from "lucide-react"; // still fine for generic chat-like icon


interface SocialLink {
  platform: string;
  url: string;
  text: string;
}

interface SocialMediaIconsProps {
  links: SocialLink[];
  className?: string;
}

// const getSocialIcon = (platform: string) => {
//   const platformLower = platform.trim().toLowerCase();
  
//   if (platformLower.includes('facebook')) return SiFacebook;
//   if (platformLower.includes('twitter') || platformLower.includes('x')) return SiX;
//   if (platformLower.includes('instagram')) return SiInstagram;
//   if (platformLower.includes('linkedin')) return SiLinkedin;
//   if (platformLower.includes('tiktok')) return SiTiktok;
//   if (platformLower.includes('telegram')) return SiTelegram;
//   if (platformLower.includes('threads')) return SiThreads;
//   if (platformLower.includes('youtube')) return SiYoutube;
//   if (platformLower.includes('whatsapp')) return SiWhatsapp;
  
//   // Default icon for unknown platforms
//   return MessageCircle;
  
// };

const getSocialIcon = (platform: string) => {
  const platformLower = platform.trim().toLowerCase().replace(/\s+/g, '');

  if (platformLower.includes('facebook')) return <SiFacebook className="h-5 w-5" />;
  if (platformLower.includes('twitter') || platformLower === 'x') return <SiX className="h-5 w-5" />;
  if (platformLower.includes('instagram') || platformLower === 'insta') return <SiInstagram className="h-5 w-5" />;
  if (platformLower.includes('linkedin')) return <SiLinkedin className="h-5 w-5" />;
  if (platformLower.includes('tiktok')) return <SiTiktok className="h-5 w-5" />;
  if (platformLower.includes('telegram')) return <SiTelegram className="h-5 w-5" />;
  if (platformLower.includes('threads')) return <SiThreads className="h-5 w-5" />;
  if (platformLower.includes('youtube')) return <SiYoutube className="h-5 w-5" />;
  if (platformLower.includes('whatsapp')) return <SiWhatsapp className="h-5 w-5" />;

  return <MessageCircle className="h-5 w-5" />;
};

// export const SocialMediaIcons: React.FC<SocialMediaIconsProps> = ({ links, className = '' }) => {
//   if (!links || links.length === 0) return null;

//   return (
//     <div className={`flex space-x-4 ${className}`}>
//       {links.map((link, index) => {
//         const IconComponent = getSocialIcon(link.platform);
//         return (
//           <a
//             key={index}
//             href={link.url}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-accent rounded-lg"
//             aria-label={link.text || `Visit our ${link.platform || 'social media'}`}
//           >
//             <IconComponent className="h-5 w-5" />
//           </a>
//         );
//       })}
//     </div>
//   );
// };

export const SocialMediaIcons: React.FC<SocialMediaIconsProps> = ({ links, className = '' }) => {
  if (!links || links.length === 0) return null;

  return (
    <div className={`flex space-x-4 ${className}`}>
      {links.map((link, index) => {
        if (!link.url) return null;
        return (
          <a
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-accent rounded-lg"
            aria-label={link.text || `Visit our ${link.platform || 'social media'}`}
          >
            {getSocialIcon(link.platform)}
          </a>
        );
      })}
    </div>
  );
};