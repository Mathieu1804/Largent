'use client';

import React, { useState, useEffect } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { createLinkToken, exchangePublicTokenPlaid } from '@/lib/actions/user.actions';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface ConnectBankAccountProps {
  user: any; // Replace with your user type
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  className?: string;
}

const ConnectBankAccount: React.FC<ConnectBankAccountProps> = ({ 
  user, 
  variant = 'default',
  className = ''
}) => {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Get link token when component mounts
  useEffect(() => {
    const getLinkToken = async () => {
      try {
        if (user?.$id) {
          const { linkToken } = await createLinkToken(user.$id);
          setLinkToken(linkToken);
        }
      } catch (error) {
        console.error('Error getting link token:', error);
      }
    };

    getLinkToken();
  }, [user]);

  // Plaid Link configuration
  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: async (public_token, metadata) => {
      setIsLoading(true);
      try {
        // Exchange public token for access token
        const result = await exchangePublicTokenPlaid({ publicToken: public_token, user });
        
        console.log('Bank account connected successfully:', result);
        
        // You can redirect to a success page or update the UI
        // For example, redirect to accounts page:
        router.push('/'); // or wherever you want to redirect
        
        // Or you could emit a custom event to update parent components
        window.dispatchEvent(new CustomEvent('bankAccountConnected', { 
          detail: result 
        }));
        
      } catch (error) {
        console.error('Error connecting bank account:', error);
        // Handle error (show toast, etc.)
      } finally {
        setIsLoading(false);
      }
    },
    onExit: (err, metadata) => {
      // User exited Link flow
      console.log('User exited Link flow:', err, metadata);
    },
    onEvent: (eventName, metadata) => {
      // Optional: Log Link events for analytics
      console.log('Link event:', eventName, metadata);
    },
  });

  const handleConnect = () => {
    if (ready) {
      open();
    }
  };

  return (
    <Button
      onClick={handleConnect}
      disabled={!ready || isLoading}
      variant={variant}
      className={className}
    >
      {isLoading ? 'Connecting...' : 'Connect Bank Account'}
    </Button>
  );
};

export default ConnectBankAccount;