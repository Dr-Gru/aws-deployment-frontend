
import React from 'react';
import { ModernHeroSection } from '@/components/homepage/ModernHeroSection';
import { ModernStatsSection } from '@/components/homepage/ModernStatsSection';
import { TabNavigationSection } from '@/components/homepage/TabNavigationSection';
import { FeaturedSections } from '@/components/homepage/FeaturedSections';
import { BenefitStripSection } from '@/components/homepage/BenefitStripSection';
import { LiveShoppingSection } from '@/components/homepage/LiveShoppingSection';
import { DealsSection } from '@/components/homepage/DealsSection';
import { ModernTestimonialsSection } from '@/components/homepage/ModernTestimonialsSection';
import { ModernCallToActionSection } from '@/components/homepage/ModernCallToActionSection';
import { PopupAnnouncements } from '@/components/homepage/PopupAnnouncements';
import { useThemeApplication } from '@/hooks/useThemeApplication';

export default function Index() {
  // Apply CMS theme settings
  useThemeApplication();

  return (
    <div className="min-h-screen bg-background">
      {/* Popup Announcements */}
      <PopupAnnouncements />

      {/* Modern Hero Section with CMS-driven carousel */}
      <ModernHeroSection />

      {/* Platform Statistics */}
      <ModernStatsSection />

      {/* Tab Navigation for Products/Services */}
      <TabNavigationSection />

      {/* Featured Sections (Products, Services, Vendors) */}
      <FeaturedSections />

      {/* Flash Deals Section */}
      <DealsSection />

      {/* Live Shopping Section */}
      <LiveShoppingSection />

      {/* Benefits Strip */}
      <BenefitStripSection />

      {/* Modern Testimonials */}
      <ModernTestimonialsSection />

      {/* Call to Action Section */}
      <ModernCallToActionSection />
    </div>
  );
}
