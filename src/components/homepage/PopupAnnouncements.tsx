import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';

export const PopupAnnouncements = () => {
  const { popups } = useCMS();
  const [currentPopup, setCurrentPopup] = useState<any>(null);
  const [displayedPopups, setDisplayedPopups] = useState<Set<string>>(new Set());

  useEffect(() => {
    const now = new Date();
    const currentRoute = window.location.pathname;
    
    // Find eligible popups
    const eligiblePopups = popups.filter(popup => {
      if (!popup.is_active) return false;
      
      // Check if popup has been displayed too many times
      const sessionKey = `popup_${popup.id}_count`;
      const displayCount = parseInt(sessionStorage.getItem(sessionKey) || '0');
      if (displayCount >= popup.max_displays_per_session) return false;
      
      // Check date constraints
      if (popup.start_date && new Date(popup.start_date) > now) return false;
      if (popup.end_date && new Date(popup.end_date) < now) return false;
      
      // Check target pages
      if (popup.target_pages && popup.target_pages.length > 0) {
        const isTargeted = popup.target_pages.some(page => 
          page === '*' || currentRoute === page || currentRoute.startsWith(page)
        );
        if (!isTargeted) return false;
      }
      
      return true;
    });

    // Show the highest priority popup (first in array)
    if (eligiblePopups.length > 0 && !currentPopup) {
      const popupToShow = eligiblePopups[0];
      if (!displayedPopups.has(popupToShow.id)) {
        setCurrentPopup(popupToShow);
        setDisplayedPopups(prev => new Set([...prev, popupToShow.id]));
        
        // Track display count
        const sessionKey = `popup_${popupToShow.id}_count`;
        const currentCount = parseInt(sessionStorage.getItem(sessionKey) || '0');
        sessionStorage.setItem(sessionKey, (currentCount + 1).toString());
      }
    }
  }, [popups, currentPopup, displayedPopups]);

  const closePopup = () => {
    setCurrentPopup(null);
  };

  const getPopupIcon = (type: string) => {
    switch (type) {
      case 'promotion': return '🎉';
      case 'discount': return '💰';
      case 'alert': return '⚠️';
      case 'maintenance': return '🔧';
      default: return '📢';
    }
  };

  const getPopupColors = (type: string) => {
    switch (type) {
      case 'promotion': 
        return 'from-purple-500 to-pink-500';
      case 'discount': 
        return 'from-green-500 to-emerald-500';
      case 'alert': 
        return 'from-orange-500 to-red-500';
      case 'maintenance': 
        return 'from-blue-500 to-indigo-500';
      default: 
        return 'from-gray-500 to-slate-500';
    }
  };

  if (!currentPopup) return null;

  return (
    <Dialog open={!!currentPopup} onOpenChange={closePopup}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-0">
        <div className={`relative bg-gradient-to-br ${getPopupColors(currentPopup.popup_type)} text-white`}>
          {/* Close button */}
          <button
            onClick={closePopup}
            className="absolute top-4 right-4 z-10 p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Content */}
          <div className="p-8 text-center space-y-4">
            <div className="text-4xl mb-4">
              {getPopupIcon(currentPopup.popup_type)}
            </div>
            
            <h3 className="text-2xl font-bold">
              {currentPopup.title}
            </h3>
            
            <div className="text-white/90 leading-relaxed">
              {currentPopup.content.split('\n').map((line: string, index: number) => (
                <p key={index} className={index > 0 ? 'mt-2' : ''}>
                  {line}
                </p>
              ))}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                variant="secondary" 
                size="lg" 
                className="flex-1 bg-white text-gray-900 hover:bg-white/90"
                onClick={closePopup}
              >
                Learn More
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="flex-1 border-white/30 text-white hover:bg-white/10"
                onClick={closePopup}
              >
                Maybe Later
              </Button>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute -top-2 -right-2 w-16 h-16 bg-white/10 rounded-full" />
            <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/5 rounded-full" />
            <div className="absolute top-1/3 -left-2 w-8 h-8 bg-white/10 rounded-full" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};