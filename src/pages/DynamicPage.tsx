import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { cmsService, CMSPage } from '@/services/cmsService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { MainHeader } from '@/components/layout/MainHeader';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { Footer } from '@/components/layout/Footer';

// Use the CMSPage interface from cmsService
type DynamicPageData = CMSPage;

export const DynamicPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<DynamicPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      if (!slug) return;

      try {
        const response = await cmsService.getCmsPageBySlug(slug);

        if (response.success) {
          // Only show active pages
          if (response.data.isActive) {
            setPage(response.data);
          } else {
            setNotFound(true);
          }
        } else {
          console.error('Error fetching page:', response.error);
          setNotFound(true);
        }
      } catch (error) {
        console.error('Error fetching page:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <MainHeader />
        <MainNavigation />
        
        {/* Loading Hero Section */}
        <div className="bg-gradient-to-r from-primary/5 to-secondary/5 border-b">
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto text-center">
              <div className="animate-pulse">
                <div className="h-12 bg-muted rounded w-3/4 mx-auto mb-4" />
                <div className="h-6 bg-muted rounded w-1/2 mx-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* Loading Content */}
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </div>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  if (notFound || !page) {
    return (
      <div className="min-h-screen bg-background">
        <MainHeader />
        <MainNavigation />
        
        {/* 404 Hero Section */}
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-b">
          <div className="container mx-auto px-4 py-16">
            <div className="max-w-2xl mx-auto text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6" style={{ color: 'hsl(var(--title-blue))' }}>
                404
              </h1>
              <h2 className="text-2xl md:text-3xl font-semibold mb-4" style={{ color: 'hsl(var(--title-blue))' }}>
                Page Not Found
              </h2>
              <p className="text-lg opacity-80" style={{ color: 'hsl(var(--text-gray))' }}>
                The page you're looking for doesn't exist or has been moved.
              </p>
            </div>
          </div>
        </div>

        {/* 404 Content */}
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="space-y-6">
              <p style={{ color: 'hsl(var(--text-gray))' }}>
                You might want to check the URL or go back to the homepage.
              </p>
              <div className="flex justify-center gap-4">
                <Button 
                  onClick={() => window.history.back()}
                  variant="outline"
                >
                  Go Back
                </Button>
                <Button 
                  onClick={() => window.location.href = '/'}
                  variant="default"
                >
                  Go Home
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MainHeader />
      <MainNavigation />
      
      {/* Page Hero Section */}
      <div className="bg-gradient-to-r from-primary/5 to-secondary/5 border-b">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'hsl(var(--title-blue))' }}>
              {page.title}
            </h1>
            {page.metaDescription && (
              <p className="text-lg md:text-xl opacity-80 max-w-2xl mx-auto" style={{ color: 'hsl(var(--text-gray))' }}>
                {page.metaDescription}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {page.content ? (
            <article className="prose prose-lg max-w-none">
              <div 
                className="leading-relaxed" 
                style={{ 
                  color: 'hsl(var(--text-gray))',
                  fontSize: '1.125rem',
                  lineHeight: '1.75rem'
                }}
                dangerouslySetInnerHTML={{ 
                  __html: page.content
                }}
              />
            </article>
          ) : (
            <div className="text-center py-16">
              <FileText className="h-16 w-16 mx-auto mb-6 opacity-30" style={{ color: 'hsl(var(--text-gray))' }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'hsl(var(--title-blue))' }}>
                No Content Available
              </h3>
              <p style={{ color: 'hsl(var(--text-gray))' }}>
                This page doesn't have any content yet.
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DynamicPage;