import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import TicketSubmission from '@/components/client/TicketSubmission';
import { PageLayout } from '@/components/layout/PageLayout';

const Support = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Support Center</h1>
            <p className="text-muted-foreground">Please sign in to access support tickets.</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        <TicketSubmission />
      </div>
    </PageLayout>
  );
};

export default Support;