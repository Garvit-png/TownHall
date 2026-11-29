"use client";

import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { useRouter } from "next/navigation";
import { Shield, Users, FileText } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Agar already signed in hai toh seedha /concerns pe bhejo
  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/concerns");
    }
  }, [status, router]);

  // Loading state
  if (status === "loading" || status === "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-light tracking-tight">
              A reliable place for students to raise{" "}
              <span className="text-primary font-normal">concerns together.</span>
            </h1>
            <p className="text-base text-muted-foreground max-w-xl mx-auto font-normal">
              Only for verified Rishihood students. Search, vote, and post your concerns anonymously.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button
              size="lg"
              className="text-base px-8 w-full sm:w-auto"
              onClick={() => signIn("google", { callbackUrl: "/concerns" })}
            >
              Sign In with Google
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-base px-8 w-full sm:w-auto"
              onClick={() => router.push("/concerns")}
            >
              Go to TownHall
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2026 TownHall · Rishihood University</p>
        </div>
      </footer>
    </div>
  );
}
