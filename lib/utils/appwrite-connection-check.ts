import { Client, Account } from 'appwrite';

const checkAppwriteConnection = async (): Promise<boolean> => {
  try {
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);

    const account = new Account(client);
    await account.get(); // Attempt to fetch account details to check connection

    return true; // Connection successful
  } catch (error) {
    console.error("Appwrite connection error:", error);
    return false; // Connection failed
  }
};

export default checkAppwriteConnection;