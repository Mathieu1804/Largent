import HeaderBox from '@/components/HeaderBox'
import { Pagination } from '@/components/Pagination';
import TransactionsTable from '@/components/TransactionsTable';
import { getAccount, getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { formatAmount } from '@/lib/utils';
import { redirect } from 'next/navigation';
import React from 'react';

// Define search param props
interface SearchParamProps {
  searchParams: Promise<{
    id?: string;
    page?: string;
  }>;
}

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

const TransactionHistory = async ({ searchParams }: SearchParamProps) => {
  const { id, page } = await searchParams;
  const currentPage = Number(page as string) || 1;
  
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
      <div className="transactions">
        <div className="transactions-header">
          <HeaderBox 
            title="Transaction History"
            subtext="No accounts found. Please link a bank account to view transactions."
          />
        </div>
      </div>
    );
  }
  
  const accountsData = accounts.data;
  const appwriteItemId = (id as string) || accountsData[0]?.appwriteItemId;
  
  const account = await getAccount({ appwriteItemId });
  
  if (!account || !account.transactions || !account.data) {
    return (
      <div className="transactions">
        <div className="transactions-header">
          <HeaderBox 
            title="Transaction History"
            subtext="No transactions found for this account."
          />
        </div>
      </div>
    );
  }
  
  const rowsPerPage = 10;
  const totalPages = Math.ceil(account.transactions.length / rowsPerPage);
  const indexOfLastTransaction = currentPage * rowsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - rowsPerPage;
  const currentTransactions = account.transactions.slice(
    indexOfFirstTransaction, indexOfLastTransaction
  );
  
  return (
    <div className="transactions">
      <div className="transactions-header">
        <HeaderBox 
          title="Transaction History"
          subtext="See your bank details and transactions."
        />
      </div>
      <div className="space-y-6">
        <div className="transactions-account">
          <div className="flex flex-col gap-2">
            <h2 className="text-18 font-bold text-white">{account.data.name}</h2>
            <p className="text-14 text-blue-25">
              {account.data.officialName}
            </p>
            <p className="text-14 font-semibold tracking-[1.1px] text-white">
              ●●●● ●●●● ●●●● {account.data.mask}
            </p>
          </div>
          
          <div className='transactions-account-balance'>
            <p className="text-14">Current balance</p>
            <p className="text-24 text-center font-bold">{formatAmount(account.data.currentBalance)}</p>
          </div>
        </div>
        <section className="flex w-full flex-col gap-6">
          <TransactionsTable 
            transactions={currentTransactions}
          />
          {totalPages > 1 && (
            <div className="my-4 w-full">
              <Pagination totalPages={totalPages} page={currentPage} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default TransactionHistory;