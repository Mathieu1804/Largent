import { adaptAppwriteUser } from "@/lib/utils";
import MobileNav from "@/components/MobileNav";
import Sidebar from "@/components/Sidebar";
import Image from "next/image";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getLoggedInUser } from "@/lib/actions/user.actions";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Get the logged-in user
  const loggedIn = await getLoggedInUser();
  
  // Get the current pathname
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  
  // For debugging - let's temporarily allow all pages
  console.log('Current pathname:', pathname);
  console.log('User logged in:', !!loggedIn);
  
  // Temporarily commented out to debug the sign-up flow
  // if (!loggedIn && pathname !== '/link-account') {
  //   redirect('/sign-in');
  // }
  
  return (
   <main className="flex h-screen w-full font-inter">
     {loggedIn ? <Sidebar user={adaptAppwriteUser(loggedIn)} /> : null}
     <div className="flex size full flex-col">
        <div className="root-layout">
          <Image src="/icons/logo.svg" width={30} height={30} alt="logo"/>
          <div>
              {loggedIn ? <MobileNav user={adaptAppwriteUser(loggedIn)} /> : null}
          </div>
        </div>
        {children}
     </div>
   </main>
  );
}
