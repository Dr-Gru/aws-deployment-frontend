import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { MainHeader } from '@/components/layout/MainHeader';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { Footer } from '@/components/layout/Footer';

interface DynamicPageData {
  id: string;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  content_type: 'text' | 'pdf';
  pdf_url?: string;
  is_active: boolean;
}

export const DynamicPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<DynamicPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      if (!slug) return;

      try {
        const { data, error } = await supabase
          .from('cms_pages')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .single();

        if (error) {
          console.error('Error fetching page:', error);
          setNotFound(true);
          return;
        }

        setPage(data as DynamicPageData);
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
        {/*<MainNavigation />*/}
        <div className="container mx-auto px-4 py-16">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/2" />
            <div className="h-4 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-full" />
            <div className="h-4 bg-muted rounded w-2/3" />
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
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4" style={{ color: 'hsl(var(--title-blue))' }}>Page Not Found</h1>
          <p style={{ color: 'hsl(var(--text-gray))' }}>The page you're looking for doesn't exist.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MainHeader />
      <MainNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: 'hsl(var(--title-blue))' }}>
              {page.content_type === 'text' ? (
                <FileText className="h-5 w-5" />
              ) : (
                <Download className="h-5 w-5" />
              )}
              {page.title}
            </CardTitle>
            {page.description && (
              <CardDescription style={{ color: 'hsl(var(--text-gray))' }}>{page.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {page.content_type === 'text' ? (
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap" style={{ color: 'hsl(var(--text-gray))' }}>
                  {page.content}
                </div>
              </div>
            ) : page.pdf_url ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p style={{ color: 'hsl(var(--text-gray))' }}>
                    This page contains a PDF document. You can view it below or download it.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => window.open(page.pdf_url, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in New Tab
                    </Button>
                    <Button
                      variant="default"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = page.pdf_url!;
                        link.download = `${page.title}.pdf`;
                        link.click();
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                </div>
                
                {/* PDF Viewer */}
                <div className="w-full h-screen border rounded-lg overflow-hidden">
                  <iframe
                    src={page.pdf_url}
                    className="w-full h-full"
                    title={page.title}
                    loading="lazy"
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p style={{ color: 'hsl(var(--text-gray))' }}>No content available for this page.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default DynamicPage;