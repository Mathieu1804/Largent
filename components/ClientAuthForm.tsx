"use client";
// components/ClientAuthForm.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";
import { serverSignIn, serverSignUp } from "@/app/(auth)/actions";

type AuthFormProps = {
  mode: "signin" | "signup";
};

export default function ClientAuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let result;
      
      if (mode === "signup") {
        result = await serverSignUp(email, password, name);
      } else {
        result = await serverSignIn(email, password);
      }
      
      if (result.success) {
        router.push("/dashboard");
        router.refresh(); // Ensure the UI updates with the new auth state
      } else {
        setError(result.error || "Authentication failed");
      }
    } catch (err: any) {
      console.error("Form submission error:", err);
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>{mode === "signin" ? "Sign In" : "Sign Up"}</h2>
      
      <form onSubmit={handleSubmit}>
        {mode === "signup" && (
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}
        
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <button type="submit" disabled={loading}>
          {loading ? "Processing..." : mode === "signin" ? "Sign In" : "Sign Up"}
        </button>
      </form>
      
      <div className="auth-switch">
        {mode === "signin" ? (
          <p>
            Don&apos;t have an account?{" "}
            <a href="/sign-up">Sign up</a>
          </p>
        ) : (
          <p>
            Already have an account?{" "}
            <a href="/sign-in">Sign in</a>
          </p>
        )}
      </div>
    </div>
  );
}