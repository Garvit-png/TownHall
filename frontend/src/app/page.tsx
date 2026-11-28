"use client";

import { Button } from "@/components/ui/button";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useRouter } from "next/navigation";
import { Shield, Users, FileText } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const router = useRouter();

  const handleSignIn = () => {
    window.location.href = "/api/auth/signin";
  };

  const handleGoToTownHall = () => {
    router.push("/concerns");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Image
              src="/rishi.png"
              alt="Rishihood University Logo"
              width={32}
              height={32}
              className="object-contain"
            />
            <div className="flex flex-col">
              <div className="text-sm font-bold leading-tight">TownHall</div>
              <div className="text-xs text-muted-foreground leading-tight">Rishihood University</div>
            </div>
          </div>
          <AnimatedThemeToggler
            variant="circle"
            className="p-2 rounded-full hover:bg-accent transition-colors"
          />
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 md:py-20">
        <div className="max-w-3xl w-full mx-auto text-center space-y-6">

          {/* Headline */}
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-snug">
              A reliable place for students to raise{" "}
              <span className="text-primary font-normal">concerns together.</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto font-normal">
              Only for verified Rishihood students. Search, vote, and post your concerns anonymously.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Button
              size="lg"
              className="w-full sm:w-auto text-sm px-6"
              onClick={handleSignIn}
            >
              Sign In with Google
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto text-sm px-6"
              onClick={handleGoToTownHall}
            >
              Go to TownHall
            </Button>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
            <div className="p-4 rounded-lg border bg-card text-left">
              <Shield className="h-5 w-5 text-primary mb-2" />
              <h3 className="text-sm font-medium mb-1">Verified student access</h3>
              <p className="text-xs text-muted-foreground font-normal">
                Only @rishihood.edu.in emails can access the platform.
              </p>
            </div>

            <div className="p-4 rounded-lg border bg-card text-left">
              <Users className="h-5 w-5 text-primary mb-2" />
              <h3 className="text-sm font-medium mb-1">Clear and fair voting</h3>
              <p className="text-xs text-muted-foreground font-normal">
                Search first, then vote or post if your concern isn't listed.
              </p>
            </div>

            <div className="p-4 rounded-lg border bg-card text-left">
              <FileText className="h-5 w-5 text-primary mb-2" />
              <h3 className="text-sm font-medium mb-1">One concern per student</h3>
              <p className="text-xs text-muted-foreground font-normal">
                One post per student — equal voice for everyone.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-4">
        <div className="max-w-5xl mx-auto px-4 text-center text-xs text-muted-foreground">
          <p>&copy; 2024 TownHall · Rishihood University</p>
        </div>
      </footer>
    </div>
  );
}
