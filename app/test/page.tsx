'use client';

import { useEffect, useState } from 'react';
import { Client } from 'appwrite';

// Simple connection check - just tries to create a client
async function checkAppwriteConnection() {
  try {
    const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
    const project = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
    
    // Check if environment variables are defined
    if (!endpoint || !project) {
      console.error('Appwrite environment variables are not defined');
      return false;
    }
    
    // Creating a client doesn't actually connect - just configure
    const client = new Client()
      .setEndpoint(endpoint)
      .setProject(project);
    
    // Just check if we have valid env variables
    return true;
  } catch (error) {
    console.error('Appwrite configuration error:', error);
    return false;
  }
}

const Test = () => {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        setIsLoading(true);
        const connectionStatus = await checkAppwriteConnection();
        setIsConnected(connectionStatus);
      } catch (error) {
        console.error('Connection check error:', error);
        setIsConnected(false);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkConnection();
  }, []);

  return (
    <div>
      <h1>Appwrite Connection Test</h1>
      
      {isLoading ? (
        <p>Checking connection...</p>
      ) : isConnected ? (
        <div>
          <p>✅ Appwrite configuration is valid!</p>
          <p>
            Endpoint: {process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}<br />
            Project: {process.env.NEXT_PUBLIC_APPWRITE_PROJECT}
          </p>
        </div>
      ) : (
        <div>
          <p>❌ Appwrite configuration is invalid.</p>
          <p>
            Please check your environment variables.
          </p>
        </div>
      )}
    </div>
  );
};

export default Test;