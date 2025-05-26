'use client';
import { useEffect } from 'react';

export default function SessionBridge() {
  console.log('SessionBridge component loaded');
  
  useEffect(() => {
    console.log('SessionBridge useEffect running');
    
    const setServerSession = async () => {
      try {
        // Get all cookies and find the Appwrite session cookie
        const cookies = document.cookie.split(';');
        const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT || '68009ca50017a6424e40';
        const sessionCookieName = `a_session_${projectId}`;
        
        console.log('All cookies:', document.cookie);
        console.log('Looking for cookie name:', sessionCookieName);
        
        let sessionSecret = '';
        for (const cookie of cookies) {
          const [name, value] = cookie.trim().split('=');
          if (name === sessionCookieName) {
            sessionSecret = decodeURIComponent(value);
            break;
          }
        }
        
        console.log('Found client-side session cookie:', !!sessionSecret);
        
        if (sessionSecret) {
          console.log('Attempting to bridge session...');
          // Send session to server via API route
          const response = await fetch('/api/auth/session', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              sessionId: 'current',
              secret: sessionSecret,
            }),
          });
          
          if (response.ok) {
            console.log('Session bridged successfully');
            // Reload the page to trigger server-side session check
            setTimeout(() => window.location.reload(), 1000);
          } else {
            console.error('Failed to bridge session:', await response.text());
          }
        } else {
          console.log('No client-side session found');
          console.log('Available cookies:', cookies.map(c => c.trim().split('=')[0]));
        }
      } catch (error) {
        console.log('Error bridging session:', error);
      }
    };

    // Run after a short delay to ensure cookies are set
    setTimeout(setServerSession, 1000);
  }, []);

  return null; // This component doesn't render anything
}
