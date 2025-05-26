"use server";

import { account, databases, appwriteConfig } from '@/lib/appwrite-client';

// Define User interface here instead of importing
// This should match your User interface from types/index.d.ts
interface AppwriteUser {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  name: string;
  email: string;
  [key: string]: any;
}

// Function to get the logged-in user with additional details
export async function getLoggedInUser() {
  try {
    // Get the current user from Appwrite account
    const currentAccount = await account.get() as AppwriteUser;
    
    if (!currentAccount) return null;
    
    // Get additional user info from database if needed
    try {
      const userDoc = await databases.getDocument(
        appwriteConfig.databaseId,
        appwriteConfig.usersCollectionId,
        currentAccount.$id
      );
      
      // Map the Appwrite user and database document to the User type expected by components
      // Including ALL required properties from the User type
      const mappedUser = {
        // Properties from error message
        $id: currentAccount.$id, // Note: Using $id instead of userId
        userId: currentAccount.$id, // Keep this for backward compatibility
        address1: userDoc.address1 || '',
        dateOfBirth: userDoc.dateOfBirth || '',
        ssn: userDoc.ssn || '',
        
        // Properties from previous implementation
        email: currentAccount.email,
        name: currentAccount.name,
        firstName: userDoc.firstName || '',
        lastName: userDoc.lastName || '',
        dwollaCustomerId: userDoc.dwollaCustomerId || '',
        dwollaCustomerUrl: userDoc.dwollaCustomerUrl || '',
        createdAt: userDoc.createdAt || currentAccount.$createdAt,
        updatedAt: userDoc.updatedAt || currentAccount.$updatedAt,
        address: userDoc.address || '', // Keeping this in case it's used elsewhere
        city: userDoc.city || '',
        state: userDoc.state || '',
        postalCode: userDoc.postalCode || '',
      };
      
      return mappedUser;
    } catch (err) {
      console.log("User document not found, creating basic user object");
      
      // Create a basic User object from just the account data
      return {
        // Properties from error message
        $id: currentAccount.$id,
        userId: currentAccount.$id,
        address1: '',
        dateOfBirth: '',
        ssn: '',
        
        // Properties from previous implementation
        email: currentAccount.email,
        name: currentAccount.name,
        firstName: '',
        lastName: '',
        dwollaCustomerId: '',
        dwollaCustomerUrl: '',
        createdAt: currentAccount.$createdAt,
        updatedAt: currentAccount.$updatedAt,
        address: '',
        city: '',
        state: '',
        postalCode: '',
      };
    }
  } catch (error) {
    // User is not logged in
    console.log("User not logged in or session expired");
    return null;
  }
}