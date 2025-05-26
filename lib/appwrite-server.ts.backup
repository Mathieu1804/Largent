"use server";
import { Client, Account, Databases, Teams, Storage } from "appwrite";
import { cookies } from "next/headers";

export async function createSessionClient() {
  console.log("🔧 Server env check:");
  console.log("NEXT_PUBLIC_APPWRITE_ENDPOINT:", process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT);
  console.log("APPWRITE_ENDPOINT:", process.env.APPWRITE_ENDPOINT);
  console.log("NEXT_PUBLIC_APPWRITE_PROJECT:", process.env.NEXT_PUBLIC_APPWRITE_PROJECT);
  console.log("APPWRITE_PROJECT:", process.env.APPWRITE_PROJECT);
  const client = new Client()
    .setEndpoint((process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT) as string)
    .setProject((process.env.APPWRITE_PROJECT || process.env.NEXT_PUBLIC_APPWRITE_PROJECT) as string);
  
  try {
    const cookieStore = await cookies();
    const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
    console.log("🔍 Server looking for cookie:", `a_session_${projectId}`);
    const sessionCookieName = `a_session_${projectId}`;
    console.log("🍪 Available cookies:", cookieStore.getAll().map(c => c.name));
    const sessionCookie = cookieStore.get(sessionCookieName);
    console.log("🎯 Looking for:", sessionCookieName, "Found:", !!sessionCookie);
    const sessionValue = sessionCookie?.value;
    
    if (!sessionValue) {
      throw new Error("No session found");
    }
    
    console.log("🔐 Server: Attempting to set session with value length:", sessionValue?.length);
    client.setSession(sessionValue);
    console.log("✅ Server: Session set successfully");
  } catch (error) {
    console.log("❌ Server: Session error details:", error.message || error);
    throw new Error("Session error");
  }
  
  return {
    account: new Account(client),
    database: new Databases(client)
  };
}

export async function createAdminClient() {
  const client = new Client()
    .setEndpoint((process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT) as string)
    .setProject((process.env.APPWRITE_PROJECT || process.env.NEXT_PUBLIC_APPWRITE_PROJECT) as string);
  
  // For server-side API key authentication - handle different SDK versions
  if (process.env.APPWRITE_API_KEY) {
    try {
      // Try the newer method first
    } catch (error) {
    console.log("❌ Server: Session error details:", error.message || error);
      console.warn("Could not set API key:", error);
    }
  }
  
  return {
    account: new Account(client),
    database: new Databases(client),
    teams: new Teams(client),
    storage: new Storage(client)
  };
}
