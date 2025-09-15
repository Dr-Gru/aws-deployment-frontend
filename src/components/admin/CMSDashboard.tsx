import React, { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Image, 
  Star, 
  Globe, 
  MessageSquare, 
  Palette, 
  Settings2,
  Plus,
  Edit,
  Eye,
  Users,
  ShoppingBag,
  Zap,
  DollarSign
} from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
// import { useFlashSales } from '@/hooks/useFlashSales';
// import { useFlashSaleRequests } from '@/hooks/useFlashSaleRequests';
import { BannerManager } from './cms/BannerManager';
import { CategoryBannerManager } from './cms/CategoryBannerManager';
import { FeaturedItemsManager } from './cms/FeaturedItemsManager';
import { PartnerSectionManager } from './cms/PartnerSectionManager';
import { PromotionalCardsManager } from './cms/PromotionalCardsManager';
import { ProductsServicesManager } from './cms/ProductsServicesManager';
import { FooterManager } from './cms/FooterManager';
import { PageBannerManager } from './cms/PageBannerManager';
import { PagesManager } from './cms/PagesManager';
import { PopupManager } from './cms/PopupManager';
import { CheckoutSettingsManager } from './cms/CheckoutSettingsManager';
import { EnhancedThemeManager } from './cms/EnhancedThemeManager';
import { OnboardingManager } from './cms/OnboardingManager';

export const CMSDashboard = () => {
  const cmsData = useCMS();
  const { 
    banners, 
    // featuredItems, 
    // footerContent, 
    // pageBanners, 
    // popups, 
    themeSettings, 
    // promotionalCards,
    loading 
  } = cmsData;

  // const flashSaleData = useFlashSales();
  // const { flashSales, getActiveFlashSales } = flashSaleData;
  
  // const flashSaleRequestData = useFlashSaleRequests();
  // const { requests, getPendingRequests } = flashSaleRequestData;

  const [activeTab, setActiveTab] = useState('overview');

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  const stats = useMemo(() => ({
    activeBanners: banners.filter(b => b.isActive).length,
    // totalFeatured: featuredItems.filter(f => f.is_active).length,
    // footerSections: footerContent.filter(f => f.is_active).length,
    // activePopups: popups.filter(p => p.is_active).length,
    // pageBanners: pageBanners.filter(p => p.is_active).length,
    // themeSettings: themeSettings.filter(t => t.is_active).length,
    // promotionalCards: promotionalCards.filter(p => p.is_active).length,
    // activeFlashSales: getActiveFlashSales().length,
    // pendingFlashSaleRequests: getPendingRequests().length
  }), [
    banners, 
    // featuredItems, 
    // footerContent, 
    // popups, 
    // pageBanners, 
    // themeSettings, 
    // promotionalCards, 
    // getActiveFlashSales, 
    // getPendingRequests
  ]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading CMS data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Content Management System</h1>
          <p className="text-muted-foreground">
            Manage your platform's content, branding, and user experience
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          CMS v1.0
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <div className="space-y-2">
          {/* First Row - Main Content Management */}
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 h-auto p-2">
            <TabsTrigger value="overview" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Eye className="h-5 w-5" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="banners" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Image className="h-5 w-5" />
              <span className="hidden sm:inline">Banners</span>
            </TabsTrigger>
            <TabsTrigger value="featured" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Star className="h-5 w-5" />
              <span className="hidden sm:inline">Featured</span>
            </TabsTrigger>
            <TabsTrigger value="promotional" className="flex items-center gap-2 py-3 px-4 text-sm">
              <MessageSquare className="h-5 w-5" />
              <span className="hidden sm:inline">Promos</span>
            </TabsTrigger>
            <TabsTrigger value="products-services" className="flex items-center gap-2 py-3 px-4 text-sm">
              <ShoppingBag className="h-5 w-5" />
              <span className="hidden sm:inline">Products</span>
            </TabsTrigger>
            <TabsTrigger value="footer" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Globe className="h-5 w-5" />
              <span className="hidden sm:inline">Footer</span>
            </TabsTrigger>
            <TabsTrigger value="pages" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Edit className="h-5 w-5" />
              <span className="hidden sm:inline">Pages</span>
            </TabsTrigger>
          </TabsList>

          {/* Second Row - Settings & Configuration */}
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 h-auto p-2">
            <TabsTrigger value="popups" className="flex items-center gap-2 py-3 px-4 text-sm">
              <MessageSquare className="h-5 w-5" />
              <span className="hidden sm:inline">Popups</span>
            </TabsTrigger>
            <TabsTrigger value="checkout" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Settings2 className="h-5 w-5" />
              <span className="hidden sm:inline">Checkout</span>
            </TabsTrigger>
            <TabsTrigger value="currency" className="flex items-center gap-2 py-3 px-4 text-sm">
              <DollarSign className="h-5 w-5" />
              <span className="hidden sm:inline">Currency</span>
            </TabsTrigger>
            <TabsTrigger value="onboarding" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Users className="h-5 w-5" />
              <span className="hidden sm:inline">Onboarding</span>
            </TabsTrigger>
            <TabsTrigger value="flash-sales" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Zap className="h-5 w-5" />
              <span className="hidden sm:inline">Flash Sales</span>
            </TabsTrigger>
            <TabsTrigger value="theme" className="flex items-center gap-2 py-3 px-4 text-sm">
              <Palette className="h-5 w-5" />
              <span className="hidden sm:inline">Theme</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Home Banners</CardTitle>
                <Image className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeBanners}</div>
                <p className="text-xs text-muted-foreground">
                  Active banners on homepage
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Featured Items</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalFeatured}</div>
                <p className="text-xs text-muted-foreground">
                  Products, services & vendors
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Page Banners</CardTitle>
                <Edit className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pageBanners}</div>
                <p className="text-xs text-muted-foreground">
                  Custom page headers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Popups</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activePopups}</div>
                <p className="text-xs text-muted-foreground">
                  Announcements & promotions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Footer Sections</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.footerSections}</div>
                <p className="text-xs text-muted-foreground">
                  Footer content blocks
                </p>
              </CardContent>
            </Card> */}

            {/* <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Flash Sales</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeFlashSales}</div>
                <p className="text-xs text-muted-foreground">
                  Active flash sales
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingFlashSaleRequests}</div>
                <p className="text-xs text-muted-foreground">
                  Flash sale requests to review
                </p>
              </CardContent>
            </Card> */}

            {/* <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Theme Settings</CardTitle>
                <Palette className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.themeSettings}</div>
                <p className="text-xs text-muted-foreground">
                  Active theme configurations
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Promotional Cards</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.promotionalCards}</div>
                <p className="text-xs text-muted-foreground">
                  Active promotional cards
                </p>
              </CardContent>
            </Card> */}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Latest CMS updates and changes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Banner updated</p>
                    <p className="text-xs text-muted-foreground">2 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">New popup created</p>
                    <p className="text-xs text-muted-foreground">1 hour ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Theme colors updated</p>
                    <p className="text-xs text-muted-foreground">3 hours ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Common CMS management tasks
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-2">
                  <button 
                    onClick={() => handleTabChange('banners')}
                    className="flex items-center gap-2 p-3 text-left rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="text-sm font-medium">Add New Banner</span>
                  </button>
                  <button 
                    onClick={() => handleTabChange('featured')}
                    className="flex items-center gap-2 p-3 text-left rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <Star className="h-4 w-4" />
                    <span className="text-sm font-medium">Manage Featured Items</span>
                  </button>
                  <button 
                    onClick={() => handleTabChange('popups')}
                    className="flex items-center gap-2 p-3 text-left rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span className="text-sm font-medium">Create Announcement</span>
                  </button>
                  <button 
                    onClick={() => handleTabChange('flash-sales')}
                    className="flex items-center gap-2 p-3 text-left rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <Zap className="h-4 w-4" />
                    <span className="text-sm font-medium">Manage Flash Sales</span>
                  </button>
                  <button 
                    onClick={() => handleTabChange('theme')}
                    className="flex items-center gap-2 p-3 text-left rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    <Settings2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Customize Theme</span>
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="banners" className="space-y-6">
          <Tabs defaultValue="home-banners" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="home-banners" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Home Banners
              </TabsTrigger>
              <TabsTrigger value="category-banners" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Category Banners
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="home-banners">
              <BannerManager />
            </TabsContent>
            
            <TabsContent value="category-banners">
              <CategoryBannerManager />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="featured" className="space-y-6">
          <FeaturedItemsManager />
          <PartnerSectionManager />
        </TabsContent>

        <TabsContent value="promotional" className="space-y-6">
          <PromotionalCardsManager />
        </TabsContent>

        <TabsContent value="products-services" className="space-y-6">
          <ProductsServicesManager />
        </TabsContent>

        <TabsContent value="footer" className="space-y-6">
          <FooterManager />
        </TabsContent>

        <TabsContent value="pages" className="space-y-6">
          <Tabs defaultValue="banners" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="banners" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Page Banner Management
              </TabsTrigger>
              <TabsTrigger value="pages" className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Pages Management
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="banners">
              <PageBannerManager />
            </TabsContent>
            
            <TabsContent value="pages">
              <PagesManager />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="popups" className="space-y-6">
          <PopupManager />
        </TabsContent>

        <TabsContent value="checkout" className="space-y-6">
          <CheckoutSettingsManager />
        </TabsContent>

        <TabsContent value="currency" className="space-y-6">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Currency Management - Coming Soon</p>
          </div>
        </TabsContent>

        <TabsContent value="onboarding" className="space-y-6">
          <OnboardingManager />
        </TabsContent>

        <TabsContent value="flash-sales" className="space-y-6">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Flash Sales Management - Coming Soon</p>
          </div>
        </TabsContent>

        <TabsContent value="theme" className="space-y-6">
          <EnhancedThemeManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};