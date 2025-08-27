import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { MainHeader } from './MainHeader';
import { MainNavigation } from './MainNavigation';
import { Navigation } from './Navigation';

interface PageLayoutProps {
  children: React.ReactNode;
}

export const PageLayout: React.FC<PageLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-background">
      {user ? (
        <Navigation />
      ) : (
        <>
          <MainHeader />
          <MainNavigation />
        </>
      )}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};