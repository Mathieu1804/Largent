import { useEffect, useState } from 'react';
import checkAppwriteConnection from '../lib/utils/appwrite-connection-check.ts';

const HomePage = () => {
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    const checkConnection = async () => {
      const connectionStatus = await checkAppwriteConnection();
      setIsConnected(connectionStatus);
    };

    checkConnection();
  }, []);

  return (
    <div>
      {isConnected ? (
        <p>Connected to Appwrite server!</p>
      ) : (
        <p>Not connected to Appwrite server.</p>
      )}
    </div>
  );
};

export default HomePage;