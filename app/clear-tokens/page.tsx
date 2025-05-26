"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";

const ClearToken: React.FC = () => {
  const [clearStatus, setClearStatus] = useState<string>("");
  
  const clearAllAppwriteTokens = (): void => {
    try {
      setClearStatus("Clearing tokens...");
      
      // Clear localStorage items
      const localStorageKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          localStorageKeys.push(key);
        }
      }
      
      let removedItems: number = 0;
      
      // Track tokens/items removed
      localStorageKeys.forEach(key => {
        if (key && (
          key.includes('appwrite') || 
          key.includes('session') || 
          key.includes('token') || 
          key.includes('cookie')
        )) {
          localStorage.removeItem(key);
          removedItems++;
        }
      });
      
      // Clear sessionStorage
      const sessionStorageKeys: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key) {
          sessionStorageKeys.push(key);
        }
      }
      
      sessionStorageKeys.forEach(key => {
        if (key && (
          key.includes('appwrite') || 
          key.includes('session') || 
          key.includes('token') || 
          key.includes('cookie')
        )) {
          sessionStorage.removeItem(key);
          removedItems++;
        }
      });
      
      // Clear all cookies
      const cookieNames: string[] = document.cookie.split(";").map(c => c.trim().split("=")[0]);
      let cookiesRemoved: number = 0;
      
      cookieNames.forEach(name => {
        // Expire the cookie
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        
        // Also try with different paths
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/auth`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/dashboard`;
        
        cookiesRemoved++;
      });
      
      setClearStatus(`Successfully cleared ${removedItems} storage items and ${cookiesRemoved} cookies. Please refresh the page.`);
    } catch (error: any) {
      setClearStatus(`Error clearing tokens: ${error.message}`);
      console.error("Token clearing error:", error);
    }
  };
  
  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">Clear Appwrite Tokens</h2>
      <p className="mb-4">
        If you&apos;re experiencing authentication issues or token-related errors, 
        use this utility to clear all authentication tokens and cookies.
      </p>
      
      <Button 
        onClick={clearAllAppwriteTokens} 
        className="w-full bg-red-600 hover:bg-red-700 mb-4"
      >
        Clear All Tokens
      </Button>
      
      {clearStatus && (
        <div className="p-3 bg-gray-100 rounded mt-4">
          <p>{clearStatus}</p>
          {clearStatus.includes("Successfully") && (
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full mt-4"
            >
              Refresh Page
            </Button>
          )}
        </div>
      )}
      
      <div className="text-sm text-gray-600 mt-6">
        <h3 className="font-semibold mb-2">Troubleshooting tips:</h3>
        <ol className="list-decimal pl-4 space-y-2">
          <li>Click the button above to clear all tokens</li>
          <li>Refresh the page</li>
          <li>Try signing in again</li>
          <li>If issues persist, try using Incognito/Private browsing mode</li>
          <li>Clear your browser cache completely</li>
        </ol>
      </div>
    </div>
  );
};

export default ClearToken;