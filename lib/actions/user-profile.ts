"use server";

import { ID } from "appwrite";
import { createAdminClient } from "@/lib/appwrite-server";

// Define the user profile structure
export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  state: string;
  postalCode: string;
  dateOfBirth: string;
  ssn: string;
}

// Save user profile data to Appwrite
export async function saveUserProfile(profile: UserProfile) {
  try {
    const { database } = await createAdminClient();
    
    // Replace these with your actual database and collection IDs
    const databaseId = process.env.DATABASE_ID as string;
    const userCollectionId = process.env.USER_COLLECTION_ID as string;
    
    // Create the user profile document
    const result = await database.createDocument(
      databaseId,
      userCollectionId,
      ID.unique(),
      {
        userId: profile.userId,
        firstName: profile.firstName,
        lastName: profile.lastName,
        address1: profile.address1,
        city: profile.city,
        state: profile.state,
        postalCode: profile.postalCode,
        dateOfBirth: profile.dateOfBirth,
        ssn: profile.ssn,
        createdAt: new Date().toISOString(),
      },
      [`user:${profile.userId}`] // Add document-level permissions for this user
    );
    
    return { success: true, data: result };
  } catch (error) {
    console.error("Error saving user profile:", error);
    return { success: false, error: (error as any).message };
  }
}

// Get user profile data from Appwrite
export async function getUserProfile(userId: string) {
  try {
    const { database } = await createAdminClient();
    
    // Replace these with your actual database and collection IDs
    const databaseId = process.env.DATABASE_ID as string;
    const userCollectionId = process.env.USER_COLLECTION_ID as string;
    
    // Query for the user profile document
    const result = await database.listDocuments(
      databaseId,
      userCollectionId,
      [
        // Use the Query class from Appwrite to filter documents
        // This is a pseudo-code example - adjust based on Appwrite SDK
        // Query.equal("userId", userId)
      ]
    );
    
    if (result.documents.length === 0) {
      return { success: false, error: "User profile not found" };
    }
    
    return { success: true, data: result.documents[0] };
  } catch (error) {
    console.error("Error getting user profile:", error);
    return { success: false, error: (error as any).message };
  }
}