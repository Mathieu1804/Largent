import { Client, Account, Databases, Storage, ID as AppwriteID, Query as AppwriteQuery } from 'appwrite';

// Initialize the Appwrite client
const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT || '');

// Initialize Appwrite services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Export ID and Query utilities
export const ID = AppwriteID;
export const Query = AppwriteQuery;

// Database constants
export const appwriteConfig = {
  databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '',
  transactionsCollectionId: process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID || '',
  accountsCollectionId: process.env.NEXT_PUBLIC_APPWRITE_ACCOUNTS_COLLECTION_ID || '',
  usersCollectionId: process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID || '',
  storageId: process.env.NEXT_PUBLIC_APPWRITE_STORAGE_ID || '',
};

// Helper function to get the currently logged-in user
export async function getCurrentUser() {
  try {
    const currentAccount = await account.get();
    
    if (!currentAccount) throw Error;
    
    return currentAccount;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}