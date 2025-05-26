"use server";
// app/(auth)/actions.ts

import { Client, Account, ID } from "appwrite";

// Correctly create the client with Account class
function getAccountClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT as string)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT as string);
  
  return new Account(client);
}

export async function serverSignIn(email: string, password: string) {
  try {
    const account = getAccountClient();
    await account.createSession(email, password);
    return { success: true };
  } catch (error) {
    console.error("Sign in error:", error);
    return { success: false, error: (error as any).message };
  }
}

export async function serverSignUp(email: string, password: string, name: string) {
  try {
    const account = getAccountClient();
    await account.create(ID.unique(), email, password, name);
    await account.createSession(email, password);
    return { success: true };
  } catch (error) {
    console.error("Sign up error:", error);
    return { success: false, error: (error as any).message };
  }
}

export async function serverSignOut() {
  try {
    const account = getAccountClient();
    await account.deleteSession('current');
    return { success: true };
  } catch (error) {
    console.error("Sign out error:", error);
    return { success: false, error: (error as any).message };
  }
}