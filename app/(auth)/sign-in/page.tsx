// app/(auth)/sign-in/page.tsx
import AuthForm from "@/components/AuthForm";

export default function SignInPage() {
  return (
    <div className="container mx-auto py-10">
      <AuthForm type="sign-in" />
    </div>
  );
}