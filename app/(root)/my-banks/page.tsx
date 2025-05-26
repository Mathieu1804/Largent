import BankCard from '@/components/BankCard';
import HeaderBox from '@/components/HeaderBox'
import { getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';
import React from 'react'

// No need to redefine Account interface - using the one from index.d.ts

const MyBanks = async () => {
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
  
  // Create a user name from firstName or other available fields
  const userName = loggedIn.firstName || loggedIn.name || loggedIn.email?.split('@')[0] || 'User';
  
  // Handle the case where no accounts are found
  if (!accounts) {
    return (
      <section className='flex'>
        <div className="my-banks">
          <HeaderBox 
            title="My Bank Accounts"
            subtext="No bank accounts found. Please link a bank account to get started."
          />
        </div>
      </section>
    );
  }
  
  return (
    <section className='flex'>
      <div className="my-banks">
        <HeaderBox 
          title="My Bank Accounts"
          subtext="Effortlessly manage your banking activites."
        />
        <div className="space-y-4">
          <h2 className="header-2">
            Your cards
          </h2>
          <div className="flex flex-wrap gap-6">
            {accounts.data.map((a: Account) => (
              <BankCard 
                key={a.id || a.appwriteItemId}
                account={a}
                userName={userName}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MyBanks;