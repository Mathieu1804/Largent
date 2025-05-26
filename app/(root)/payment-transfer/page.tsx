import HeaderBox from '@/components/HeaderBox'
import PaymentTransferForm from '@/components/PaymentTransferForm'
import { getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';
import React from 'react'

// Define a stripped down version of your custom User type based on error messages
interface User {
  $id: string;
  userId: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  dwollaCustomerUrl: string;
  dwollaCustomerId: string;
  address1: string;
  city: string;
  state: string;
  postalCode: string;
  dateOfBirth: string;
  ssn: string;
  // Add other required properties
}

const Transfer = async () => {
  // Get logged in user and handle null case
  const appwriteUser = await getLoggedInUser();
  
  // Redirect if not logged in
  if (!appwriteUser) {
    redirect('/sign-in');
  }
  
  // Map Appwrite user to your custom User type
  const loggedIn: User = {
    $id: appwriteUser.$id,
    userId: appwriteUser.$id,
    email: appwriteUser.email,
    name: appwriteUser.name,
    firstName: appwriteUser.prefs?.firstName || appwriteUser.name?.split(' ')[0] || '',
    lastName: appwriteUser.prefs?.lastName || appwriteUser.name?.split(' ')[1] || '',
    dwollaCustomerUrl: appwriteUser.prefs?.dwollaCustomerUrl || '',
    dwollaCustomerId: appwriteUser.prefs?.dwollaCustomerId || '',
    address1: appwriteUser.prefs?.address1 || '',
    city: appwriteUser.prefs?.city || '',
    state: appwriteUser.prefs?.state || '',
    postalCode: appwriteUser.prefs?.postalCode || '',
    dateOfBirth: appwriteUser.prefs?.dateOfBirth || '',
    ssn: appwriteUser.prefs?.ssn || '',
    // Map other properties as needed
  };
  
  const accounts = await getAccounts({ 
    userId: loggedIn.$id 
  });
  
  if (!accounts) {
    // Handle the case where no accounts are found
    return (
      <section className="payment-transfer">
        <HeaderBox 
          title="Payment Transfer"
          subtext="No accounts found. Please link a bank account to make transfers."
        />
      </section>
    );
  }
  
  const accountsData = accounts.data;
  
  return (
    <section className="payment-transfer">
      <HeaderBox 
        title="Payment Transfer"
        subtext="Please provide any specific details or notes related to the payment transfer"
      />
      <section className="size-full pt-5">
        <PaymentTransferForm accounts={accountsData} />
      </section>
    </section>
  );
};

export default Transfer;