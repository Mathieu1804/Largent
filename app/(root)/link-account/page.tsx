import { getLoggedInUser } from '@/lib/actions/user.actions';
import HeaderBox from '@/components/HeaderBox';
import { Button } from '@/components/ui/button';
import PlaidLink from '@/components/PlaidLink';
import Link from 'next/link';

const LinkAccount = async () => {
  const loggedIn = await getLoggedInUser();
  const userName = loggedIn?.name?.split(' ')[0] || 'User';

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-2xl flex-col items-center space-y-8">
        <HeaderBox
          type="title"
          title={`Welcome, ${userName}!`}
          subtext="Connect your bank account to get started."
        />
        
        <div className="flex w-full flex-col items-center space-y-6 rounded-lg bg-white p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Connect Your Bank Account
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            { true ? ( // Temporarily use mock user
              <PlaidLink user={{$id: "test-user", name: "Test User"}} variant="primary" />
            ) : (
              <Button disabled>Please sign in to connect</Button>
            )}
            
            <Link href="/">
              <Button variant="outline">Skip for Now</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkAccount;
