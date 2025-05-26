"use client";
import { useState, useEffect } from "react";
import { signIn, signUp } from "@/lib/actions/user.actions";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import CustomInput from "@/components/CustomInput";
// Import the specific types from Appwrite
import { Client, Account, ID, Models } from "appwrite";

// Define form validation schemas
const signInSchema = z.object({
  userIdOrEmail: z.string().min(1, { message: "User ID or email is required" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
});

const signUpSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
  address1: z.string().min(1, { message: "Address is required" }),
  city: z.string().min(1, { message: "City is required" }),
  state: z.string().min(1, { message: "State is required" }),
  postalCode: z.string().min(5, { message: "Postal code must be at least 5 characters" }),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: "Date must be in YYYY-MM-DD format" }),
  ssn: z.string().min(4, { message: "SSN must be at least 4 characters" }),
  email: z.string().email({ message: "Please enter a valid email" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
});

// Create union type for both schemas
type SignInFormValues = z.infer<typeof signInSchema>;
type SignUpFormValues = z.infer<typeof signUpSchema>;

// Define form types
type AuthFormProps = {
  type: "sign-in" | "sign-up";
};

// Create a client
function createAppwriteClient(): Client {
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT as string;
  const project = process.env.NEXT_PUBLIC_APPWRITE_PROJECT as string;
  
  console.log("Creating Appwrite client with:", {
    endpoint,
    project
  });
  
  // Clear any existing tokens before creating a client
  // Helps prevent invalid token errors
  if (typeof window !== 'undefined') {
    localStorage.removeItem('appwrite-token');
    sessionStorage.removeItem('appwrite-token');
  }
  
  const client = new Client();
  client
    .setEndpoint(endpoint)
    .setProject(project);
    
  return client;
}

export default function AuthForm({ type }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Define a reusable function to clear all tokens and storage
  const clearAllTokens = () => {
    if (typeof window !== 'undefined') {
      console.log("Aggressively clearing all client-side storage and tokens");
      
      // Clear localStorage items
      localStorage.removeItem('appwrite-token');
      localStorage.removeItem('appwrite-fallback-cookie');
      
      // Try to clear all localStorage items that might be related to Appwrite
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('appwrite') || key.includes('session') || key.includes('token'))) {
          localStorage.removeItem(key);
        }
      }
      
      // Clear sessionStorage
      sessionStorage.removeItem('appwrite-token');
      sessionStorage.clear(); // More aggressive approach
      
      // Clear all cookies
      document.cookie.split(";").forEach(function(c) {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      // Try to force expire any cookies with different paths
      const paths = ['/', '/auth', '/dashboard'];
      const domains = [window.location.hostname, '.' + window.location.hostname];
      
      // Attempt to clear cookies with different path/domain combinations
      paths.forEach(path => {
        domains.forEach(domain => {
          document.cookie = `appwrite-token=;expires=${new Date().toUTCString()};path=${path};domain=${domain}`;
          document.cookie = `session=;expires=${new Date().toUTCString()};path=${path};domain=${domain}`;
          document.cookie = `a_session=;expires=${new Date().toUTCString()};path=${path};domain=${domain}`;
        });
      });
    }
  };

  // Check for existing session on component mount
  useEffect(() => {
    setIsMounted(true);
    
    // Function to clear all tokens and storage
    const clearAllTokens = () => {
      if (typeof window !== 'undefined') {
        console.log("Aggressively clearing all client-side storage and tokens");
        
        // Clear localStorage items
        localStorage.removeItem('appwrite-token');
        localStorage.removeItem('appwrite-fallback-cookie');
        
        // Try to clear all localStorage items that might be related to Appwrite
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.includes('appwrite') || key.includes('session') || key.includes('token'))) {
            localStorage.removeItem(key);
          }
        }
        
        // Clear sessionStorage
        sessionStorage.removeItem('appwrite-token');
        sessionStorage.clear(); // More aggressive approach
        
        // Clear all cookies
        document.cookie.split(";").forEach(function(c) {
          document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        });

        // Try to force expire any cookies with different paths
        const paths = ['/', '/auth', '/dashboard'];
        const domains = [window.location.hostname, '.' + window.location.hostname];
        
        // Attempt to clear cookies with different path/domain combinations
        paths.forEach(path => {
          domains.forEach(domain => {
            document.cookie = `appwrite-token=;expires=${new Date().toUTCString()};path=${path};domain=${domain}`;
            document.cookie = `session=;expires=${new Date().toUTCString()};path=${path};domain=${domain}`;
            document.cookie = `a_session=;expires=${new Date().toUTCString()};path=${path};domain=${domain}`;
          });
        });
      }
    };
    
    // Always clear tokens first - aggressive approach to fix issues
    clearAllTokens();
    
    // Check for active session
    const checkActiveSession = async () => {
      try {
        const client = createAppwriteClient();
        const account = new Account(client);
        
        try {
          // After clearing tokens, try to create a fresh client
          console.log("Checking for active session with fresh client...");
          
          try {
            // Explicitly check if session is valid
            const session = await account.getSession('current');
            console.log("Active session found:", session);
            
            // Verify the session token isn't expired
            const now = new Date();
            const expiry = new Date(session.expire);
            
            if (now > expiry) {
              console.log("Session token has expired, deleting session");
              try {
                await account.deleteSession('current');
              } catch (e) {
                console.log("Error deleting expired session:", e);
                // Clear tokens anyway
                clearAllTokens();
              }
              return;
            }
            
            // Session appears valid, try to fetch user details to confirm
            try {
              const user = await account.get();
              console.log("Current user fetched successfully:", user);
              
              // We have both a valid session and user - we're logged in
              setActiveSession(session);
              setCurrentUser(user);
              setDebugInfo({
                activeSession: session,
                currentUser: user,
                message: "You are already logged in with valid session"
              });
            } catch (userError) {
              console.error("Error getting user:", userError);
              console.log("Session exists but user profile can't be fetched - session is invalid");
              
              // Clear everything and try to delete the session
              clearAllTokens();
              try {
                await account.deleteSession('current');
              } catch (e) {
                console.log("Error deleting invalid session:", e);
              }
            }
          } catch (sessionError) {
            console.log("No valid session found:", sessionError);
            clearAllTokens(); // Make sure everything is cleared
          }
        } catch (clientError) {
          console.error("Error with Appwrite client:", clientError);
          clearAllTokens();
        }
      } catch (error) {
        console.error("Fatal error checking session:", error);
        clearAllTokens();
      }
    };
    
    // Small delay to ensure tokens are cleared first
    setTimeout(() => {
      checkActiveSession();
    }, 100);
  }, []);

  // Create separate forms for sign-in and sign-up
  const signInForm = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      userIdOrEmail: "",
      password: "",
    },
  });

  const signUpForm = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      address1: "",
      city: "",
      state: "",
      postalCode: "",
      dateOfBirth: "",
      ssn: "",
      email: "",
      password: "",
    },
  });

  // Handle logout
  async function handleLogout() {
    setIsLoading(true);
    setError(null);
    
    try {
      const client = createAppwriteClient();
      const account = new Account(client);
      
      // Delete the current session
      await account.deleteSession('current');
      console.log("Session deleted successfully");
      
      // Clear state
      setActiveSession(null);
      setCurrentUser(null);
      setDebugInfo({
        message: "Logged out successfully"
      });
      
      // Refresh the page to ensure all state is cleared
      window.location.reload();
    } catch (error: any) {
      console.error("Logout error:", error);
      setError("Failed to log out: " + error.message);
      setDebugInfo(error);
    } finally {
      setIsLoading(false);
    }
  }

  // Handle sign-in form submission
  // Handle sign-in form submission
  async function handleSignIn(values: SignInFormValues) {
    setIsLoading(true);
    setError(null);
    setDebugInfo(null);

    try {
      console.log("🔍 Calling server-side signIn function");
      
      // Call your server-side signIn function
      const result = await signIn({
        email: values.userIdOrEmail, // Assuming it's an email
        password: values.password
      });

      if (result) {
        console.log("✅ Sign-in successful, redirecting to home");
        // Redirect to home page
        window.location.href = "/";
      } else {
        throw new Error("Sign-in failed - no result returned");
      }

    } catch (error: any) {
      console.error("❌ Sign-in error:", error);
      setError(error.message || "Sign-in failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }
  async function handleSignUp(values: SignUpFormValues) {
    setIsLoading(true);
    setError(null);
    setDebugInfo(null);

    try {
      console.log("📤 Calling signUp with data:", { email: values.email, firstName: values.firstName, lastName: values.lastName });
      
      // Call your server-side signUp function
      const result = await signUp({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName
      });
      
      console.log("📥 SignUp result received:", result);

      if (result?.success) {
        console.log("✅ Sign-up successful");
        
        // Redirect to link account page or home
        if (result.redirectTo) {
          console.log("Redirecting to:", result.redirectTo);
          window.location.href = result.redirectTo;
        } else {
          window.location.href = "/";
        }
      } else {
        throw new Error("Sign-up failed - no result returned");
      }

    } catch (error: any) {
      console.error("❌ Sign-up error:", error);
      setError(error.message || "Sign-up failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }  // Return null during SSR to prevent hydration errors
  if (!isMounted) {
    return null;
  }

  // If user is already logged in, show a different UI
  if (activeSession && currentUser) {
    return (
      <div className="container mx-auto py-10 px-4">
        {/* Centered Logo Header */}
        <header className="flex justify-center items-center mb-8">
          <Link href="/" className="cursor-pointer flex items-center gap-1">
            <Image 
              src="/icons/logo.svg"
              width={34}
              height={34}
              alt="Horizon logo"
            />
            <h1 className="text-26 font-ibm-plex-serif font-bold text-black-1">Horizon</h1>
          </Link>
        </header>
        
        {/* Debug Info Display */}
        {debugInfo && (
          <div className="mb-4 p-4 bg-gray-100 rounded-lg overflow-auto max-h-60">
            <h3 className="font-bold mb-2">Debug Info:</h3>
            <pre className="text-xs">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        )}
        
        {/* Already Logged In Container */}
        <div className="auth-form-container max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Already Logged In
          </h2>
          
          <div className="mb-6 text-center">
            <p className="mb-2">You are currently logged in as:</p>
            <p className="font-semibold">{currentUser.email}</p>
          </div>
          
          <div className="flex gap-4">
            <Button 
              type="button" 
              onClick={() => router.push("/")} 
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Go to Home
            </Button>
            
            <Button 
              type="button" 
              onClick={handleLogout} 
              disabled={isLoading} 
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800"
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> &nbsp;
                  Loading...
                </>
              ) : "Log Out"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Regular auth form UI
  return (
    <div className="container mx-auto py-10 px-4">
      {/* Centered Logo Header */}
      <header className="flex justify-center items-center mb-8">
        <Link href="/" className="cursor-pointer flex items-center gap-1">
          <Image 
            src="/icons/logo.svg"
            width={34}
            height={34}
            alt="Horizon logo"
          />
          <h1 className="text-26 font-ibm-plex-serif font-bold text-black-1">Horizon</h1>
        </Link>
      </header>
      
      {/* Debug Info Display */}
      {debugInfo && (
        <div className="mb-4 p-4 bg-gray-100 rounded-lg overflow-auto max-h-60">
          <h3 className="font-bold mb-2">Debug Info:</h3>
          <pre className="text-xs">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}
      
      {/* Auth Form Container */}
      <div className="auth-form-container max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {type === "sign-in" ? "Sign In" : "Sign Up"}
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {type === "sign-in" ? (
          <Form {...signInForm}>
            <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-8">
              <CustomInput 
                control={signInForm.control} 
                name="userIdOrEmail" 
                label="User ID or Email" 
                placeholder="Enter your User ID or Email" 
              />
              <CustomInput 
                control={signInForm.control} 
                name="password" 
                label="Password" 
                placeholder="Enter your password" 
                type="password"
              />
              <div className="flex flex-col gap-4">
                <Button type="submit" disabled={isLoading} className="form-btn">
                  {isLoading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" /> &nbsp;
                      Loading...
                    </>
                  ) : "Sign In"}
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          <Form {...signUpForm}>
            <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-8">
              <div className="flex gap-4">
                <CustomInput 
                  control={signUpForm.control} 
                  name="firstName" 
                  label="First Name" 
                  placeholder="Enter your first name" 
                />
                <CustomInput 
                  control={signUpForm.control} 
                  name="lastName" 
                  label="Last Name" 
                  placeholder="Enter your last name" 
                />
              </div>
              <CustomInput 
                control={signUpForm.control} 
                name="address1" 
                label="Address" 
                placeholder="Enter your specific address" 
              />
              <CustomInput 
                control={signUpForm.control} 
                name="city" 
                label="City" 
                placeholder="Enter your city" 
              />
              <div className="flex gap-4">
                <CustomInput 
                  control={signUpForm.control} 
                  name="state" 
                  label="State" 
                  placeholder="Example: NY" 
                />
                <CustomInput 
                  control={signUpForm.control} 
                  name="postalCode" 
                  label="Postal Code" 
                  placeholder="Example: 11101" 
                />
              </div>
              <div className="flex gap-4">
                <CustomInput 
                  control={signUpForm.control} 
                  name="dateOfBirth" 
                  label="Date of Birth" 
                  placeholder="YYYY-MM-DD" 
                />
                <CustomInput 
                  control={signUpForm.control} 
                  name="ssn" 
                  label="SSN" 
                  placeholder="Example: 1234" 
                />
              </div>
              <CustomInput 
                control={signUpForm.control} 
                name="email" 
                label="Email" 
                placeholder="Enter your email" 
              />
              <CustomInput 
                control={signUpForm.control} 
                name="password" 
                label="Password" 
                placeholder="Enter your password" 
                type="password"
              />
              <div className="flex flex-col gap-4">
                <Button type="submit" disabled={isLoading} className="form-btn">
                  {isLoading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" /> &nbsp;
                      Loading...
                    </>
                  ) : "Sign Up"}
                </Button>
              </div>
            </form>
          </Form>
        )}

        <div className="text-center mt-6">
          {type === "sign-in" ? (
            <p>
              Don&apos;t have an account?{" "}
              <a href="/sign-up" className="text-blue-600 hover:underline">
                Sign up
              </a>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <a href="/sign-in" className="text-blue-600 hover:underline">
                Sign in
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}