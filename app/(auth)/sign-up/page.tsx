// app/(auth)/sign-up/page.tsx
import AuthForm from "@/components/AuthForm";

export default function SignUpPage() {
  return (
    <div className="container mx-auto py-10">
      <AuthForm type="sign-up" />
    </div>
  );
}