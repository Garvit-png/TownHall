"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { Suspense } from "react";

function ErrorContent() {
  const params = useSearchParams();
  const error = params.get("error");

  const errorMessages: Record<string, string> = {
    Configuration: "Server configuration issue. Please contact support.",
    AccessDenied: "Access denied. Only Rishihood University emails (@rishihood.edu.in) can sign in.",
    Verification: "Sign in link expired. Please try again.",
    OAuthSignin: "Could not start Google sign in. Please try again.",
    OAuthCallback: "Google sign in failed. Please try again.",
    OAuthAccountNotLinked: "Account already exists with different sign in method.",
    Default: "An error occurred during sign in.",
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-24">
      <div className="max-w-md w-full text-center space-y-4">
        <h1 className="text-2xl font-light">Sign in failed</h1>
        <p className="text-muted-foreground">
          {error ? errorMessages[error] || errorMessages.Default : errorMessages.Default}
        </p>
        {error && (
          <p className="text-xs text-muted-foreground font-mono bg-muted px-3 py-1 rounded">
            Error: {error}
          </p>
        )}
        <Button onClick={() => window.location.href = "/"} variant="outline">
          Back to Home
        </Button>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense>
        <ErrorContent />
      </Suspense>
    </div>
  );
}
