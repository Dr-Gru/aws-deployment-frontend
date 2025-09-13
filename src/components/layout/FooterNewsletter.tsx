import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export const FooterNewsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: 'Email Required',
        description: 'Please enter your email address',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Mock newsletter signup - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSubscribed(true);
      setEmail('');
      
      toast({
        title: 'Success!',
        description: 'You have been subscribed to our newsletter',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to subscribe. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [email, toast]);

  if (isSubscribed) {
    return (
      <div className="bg-muted rounded-lg p-6 text-center">
        <div className="flex items-center justify-center mb-3">
          <div className="bg-green-100 rounded-full p-2">
            <Check className="h-6 w-6 text-green-600" />
          </div>
        </div>
        <h3 className="font-semibold mb-2">Thank you for subscribing!</h3>
        <p className="text-sm text-muted-foreground">
          You'll receive our latest updates and exclusive offers.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-muted rounded-lg p-6">
      <div className="flex items-center space-x-2 mb-3">
        <Mail className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">Stay Updated</h3>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        Subscribe to our newsletter for the latest beauty trends, exclusive offers, and tips.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          disabled={isSubmitting}
        />
        
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Subscribing...' : 'Subscribe'}
        </Button>
      </form>
      
      <p className="text-xs text-muted-foreground mt-2">
        We respect your privacy. Unsubscribe at any time.
      </p>
    </div>
  );
};