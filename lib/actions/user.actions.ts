'use server';
import { ID, Query } from "appwrite";
import { createAdminClient, createSessionClient } from "../appwrite-server";
import { databases } from "../appwrite-client";
import { cookies } from "next/headers";
import { parseStringify } from "../utils";
import { redirect } from "next/navigation";

export const signIn = async (data: any) => {
    console.log("🔍 signIn function called with data type:", typeof data);
    console.log("🔍 signIn function data:", data);
    
    let email: string;
    let password: string;
    
    try {
        // Handle different input types
        if (data instanceof FormData) {
            email = data.get('email') as string;
            password = data.get('password') as string;
            console.log("📋 FormData extracted:", { email, password: "***" });
        } else if (data && typeof data === 'object' && 'email' in data && 'password' in data) {
            email = data.email;
            password = data.password;
            console.log("📋 Object extracted:", { email, password: "***" });
        } else {
            console.error("❌ Invalid data format:", data);
            throw new Error("Invalid data format provided to signIn");
        }
        
        if (!email || !password) {
            console.error("❌ Missing credentials:", { email: !!email, password: !!password });
            throw new Error("Email and password are required");
        }
        
        console.log("🔧 Environment check:", {
            APPWRITE_ENDPOINT: !!process.env.APPWRITE_ENDPOINT,
            APPWRITE_PROJECT: !!process.env.APPWRITE_PROJECT,
            APPWRITE_KEY_EXISTS: !!process.env.APPWRITE_KEY,
            APPWRITE_KEY_LENGTH: process.env.APPWRITE_KEY?.length || 0,
        });

        console.log("🔗 Creating admin client...");
        const { account } = await createAdminClient();
        console.log("✅ Admin client created");
        
        console.log("🔐 Attempting session creation...");
        const session = await account.createEmailPasswordSession(email, password);
        
        console.log("✅ Raw session response:", {
            id: session.$id,
            userId: session.userId,
            secretExists: !!session.secret,
            secretLength: session.secret?.length || 0,
            secretPreview: session.secret ? session.secret.substring(0, 10) + "..." : "NO SECRET"
        });

        if (!session.secret || session.secret.length === 0) {
            console.error("❌ Session secret is missing or empty!");
            console.error("Full session object:", session);
            throw new Error("Session creation failed - API key may have insufficient permissions");
        }

        const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
        const cookieName = `a_session_${projectId}`;
        
        console.log("🍪 Setting cookie:", cookieName);
        const cookieStore = await cookies();
        cookieStore.set(cookieName, session.secret, {
            path: "/",
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 30,
        });

        console.log("✅ Sign-in successful!");
        return parseStringify(session);
        
    } catch (error) {
        console.error("❌ Sign-in error:", error instanceof Error ? error.message : String(error));
        console.error("❌ Full error:", error);
        
        // Clear any bad cookies
        try {
            const cookieStore = await cookies();
            const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
            const cookieName = `a_session_${projectId}`;
            cookieStore.delete(cookieName);
            console.log("🗑️ Cleared bad cookie");
        } catch (clearError) {
            console.log("⚠️ Could not clear cookie:", clearError);
        }
        
        throw error;
    }
}

export const signUp = async (userData: SignUpParams) => {
    const { email, password, firstName, lastName } = userData;
    
    try {
        const { account } = await createAdminClient();
        const newUserAccount = await account.create(
            ID.unique(), 
            email, 
            password, 
            `${firstName} ${lastName}`
        );
        const session = await account.createEmailPasswordSession(email, password);
        console.log("✅ SignUp Session created:", session.$id, "Secret length:", session.secret?.length);
        const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
        const cookieName = `a_session_${projectId}`;
        console.log("🍪 Setting cookie:", cookieName, "Secret:", session.secret?.substring(0, 10) + "...");      
        (await cookies()).set(cookieName, session.secret, {
          path: "/",
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
          maxAge: 60 * 60 * 24 * 365, // 1 year
        });
        return { success: true, user: parseStringify(newUserAccount), redirectTo: "/link-account" };
    } catch (error) {
        console.error("SignUp error:", error);
        throw error;    
    }
}

export async function getLoggedInUser() {
    try {
      const { account } = await createSessionClient();
      return await account.get();
    } catch (error) {
      console.log("Server-side session not found, user may need to sign in again");
      return null;
    }
}

export const getBanks = async ({ userId }: { userId: string }) => {
  console.log("Getting banks for userId:", userId);  
  try {
    const banks = await databases.listDocuments(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_BANKS_COLLECTION_ID!,
      [
        Query.equal("UserId", userId)
      ]
    );
    
    return banks.documents;
  } catch (error) {
    console.error("Error getting banks:", error);
    throw error;
  }
};

export const getBank = async ({ documentId }: { documentId: string }) => {
  try {
    const bank = await databases.getDocument(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_BANKS_COLLECTION_ID!,
      documentId
    );
    
    return bank;
  } catch (error) {
    console.error("Error getting bank:", error);
    throw error;
  }
};

export const logout = async () => {
    try {
        const { account } = await createSessionClient();
        
        // Delete the current session
        await account.deleteSession("current");
        
        // Clear the cookie
        const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
        const cookieName = `a_session_${projectId}`;
        console.log("🍪 Deleting cookie:", cookieName);
        (await cookies()).delete(cookieName);
        
        // Redirect to sign-in page (optional)
        redirect("/sign-in");
        
    } catch (error) {
        console.error("Logout error:", error);
        throw error;
    }
};        

// FIXED: Create Link Token for Plaid with absolute URL
export const createLinkToken = async (userId: string) => {
  try {
    console.log("Creating link token for userId:", userId);
    
    // FIX: Use absolute URL instead of relative URL
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_APP_URL 
      : 'http://localhost:3000';
    
    const url = `${baseUrl}/api/plaid/create-link-token`;
    console.log("Fetching from URL:", url);
    
    // Forward cookies for authentication
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader, // Forward authentication cookies
      },
      body: JSON.stringify({ userId }),
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error:", errorText);
      throw new Error(`Failed to create link token: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log("Link token created successfully");
    return { linkToken: data.link_token };
    
  } catch (error) {
    console.error('Error creating link token:', error);
    throw error;
  }
};

// FIXED: Exchange Public Token for Plaid with absolute URL
export const exchangePublicTokenPlaid = async ({
  publicToken,
  user,
}: {
  publicToken: string;
  user: any;
}) => {
  try {
    console.log("Exchanging public token for user:", user.$id);
    
    // FIX: Use absolute URL instead of relative URL
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_APP_URL 
      : 'http://localhost:3000';
    
    const url = `${baseUrl}/api/plaid/exchange-public-token`;
    console.log("Fetching from URL:", url);
    
    // Forward cookies for authentication
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader, // Forward authentication cookies
      },
      body: JSON.stringify({ 
        public_token: publicToken, 
        userId: user.$id 
      }),
    });

    console.log("Exchange response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Exchange API Error:", errorText);
      throw new Error(`Failed to exchange public token: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log("Public token exchanged successfully");
    return data;
    
  } catch (error) {
    console.error('Error exchanging public token:', error);
    throw error;
  }
};

// Placeholder for getBankByAccountId - you'll need to implement this based on your database schema
export const getBankByAccountId = async ({ accountId }: { accountId: string }) => {
  try {
    // Query your database for a bank record with the given accountId
    const bank = await databases.getDocument(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_BANKS_COLLECTION_ID!,
      accountId
    );
    return bank;
  } catch (error) {
    console.error("Error getting bank by account ID:", error);
    return null;
  }
};