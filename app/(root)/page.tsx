import HeaderBox from '@/components/HeaderBox'
import RecentTransactions from '@/components/RecentTransactions';
import RightSidebar from '@/components/RightSidebar';
import TotalBalancebox from '@/components/TotalBalancebox';
import { getAccount, getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';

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

const Home = async ({ searchParams }: SearchParamProps) => {
  // Await searchParams in Next.js 15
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
  
  // Now TypeScript knows loggedIn is not null
  const accounts = await getAccounts({ 
    userId: loggedIn.$id 
  });
  
  if (!accounts) {
    // Handle the case where no accounts are found
    return (
      <section className="home">
        <div className="home-content">
          <h2>No accounts found</h2>
          <p>Please link a bank account to get started.</p>
        </div>
      </section>
    );
  }
  
  const accountsData = accounts.data;
  const appwriteItemId = (id as string) || accountsData[0]?.appwriteItemId;
  
  const account = await getAccount({ appwriteItemId });
  
  // Create a name from firstName or email if needed
  const userName = loggedIn.firstName || loggedIn.name || loggedIn.email?.split('@')[0] || 'Guest';
  
  return (
    <section className="home">
      <div className="home-content">
        <header className="home-header">
          <HeaderBox
            type="greeting"
            title="Welcome"
            user={userName}
            subtext="Access and manage your account and transactions efficiently"
          />
          <TotalBalancebox
            accounts={accountsData}
            totalBanks={accounts.totalBanks}
            totalCurrentBalance={accounts.totalCurrentBalance}
          />
        </header>
        <RecentTransactions 
          accounts={accountsData}
          transactions={account?.transactions}
          appwriteItemId={appwriteItemId}
          page={currentPage}
        />
      </div>
      <RightSidebar 
        user={loggedIn}
        transactions={account?.transactions}
        banks={accountsData?.slice(0, 2)}
      />
    </section>
  );
};

export default Home;
