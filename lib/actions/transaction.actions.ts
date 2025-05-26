// Change this import path
import { databases, ID, Query } from '../appwrite-client'; // Changed from '../appwrite'

// Rest of your transaction.actions.ts file...
// For example:

export async function getTransactions(userId: string) {
  try {
    const transactions = await databases.listDocuments(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID!,
      [
        Query.equal('userId', userId),
        Query.orderDesc('date'),
      ]
    );
    
    return transactions.documents;
  } catch (error) {
    console.error("Error getting transactions:", error);
    throw error;
  }
}

export async function createTransaction(
  userId: string,
  accountId: string,
  amount: number,
  description: string,
  category: string,
  date: string
) {
  try {
    const transaction = await databases.createDocument(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID!,
      ID.unique(),
      {
        userId,
        accountId,
        amount,
        description,
        category,
        date,
        createdAt: new Date().toISOString(),
      }
    );
    
    return transaction;
  } catch (error) {
    console.error("Error creating transaction:", error);
    throw error;
  }
}

export async function updateTransaction(
  transactionId: string,
  data: { 
    amount?: number; 
    description?: string; 
    category?: string; 
    date?: string 
  }
) {
  try {
    const transaction = await databases.updateDocument(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID!,
      transactionId,
      data
    );
    
    return transaction;
  } catch (error) {
    console.error("Error updating transaction:", error);
    throw error;
  }
}

export async function deleteTransaction(transactionId: string) {
  try {
    await databases.deleteDocument(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID!,
      transactionId
    );
    
    return { success: true };
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
}
export const getTransactionsByBankId = async ({ bankId }: { bankId: string }) => {
  try {
    const transactions = await databases.listDocuments(
      process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID!,
      [
        Query.equal('senderBankId', bankId),
        // Or use OR query if you need to check receiverBankId as well
        // Query.equal('receiverBankId', bankId)
      ]
    );
    
    return transactions;
  } catch (error) {
    console.error("Error getting transactions by bank ID:", error);
    throw error;
  }
};