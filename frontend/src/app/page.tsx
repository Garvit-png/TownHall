"use client";

import { Button } from "@/components/ui/button";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useRouter } from "next/navigation";
import { Shield, Users, FileText } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function Home() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  const handleSignIn = () => {
    window.location.href = "/api/auth/signin";
  };

  const handleGoToTownHall = () => {
    router.push("/concerns");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo + Text */}
          <div className="flex items-center space-x-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="TownHall Logo"
              width={44}
              height={44}
              className="object-contain"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold text-foreground">TownHall</span>
              <span className="text-xs text-muted-foreground">Rishihood University</span>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center space-x-4">
            {mounted && (
              <AnimatedThemeToggler
                variant="circle"
                theme={isDark ? "dark" : "light"}
                onThemeChange={(t) => setTheme(t)}
                className="p-2 rounded-full hover:bg-accent transition-colors"
              />
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              A reliable place for students to raise{" "}
              <span className="text-primary">concerns together</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              This portal is only for verified college students. Every concern is tied to a real
              student record, so discussions stay authentic and accountable.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Button
              size="lg"
              className="text-lg px-8 py-6 w-full sm:w-auto"
              onClick={handleSignIn}
            >
              Sign In with Google
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 w-full sm:w-auto"
              onClick={handleGoToTownHall}
            >
              Go to TownHall
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            First search, then vote, and post only if your concern is not already listed.
          </p>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 pt-16">
            <div className="p-6 rounded-lg border bg-card text-left">
              <div className="mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Verified student access</h3>
              <p className="text-muted-foreground">
                Only students with email like name@rishihood.edu.in can access the platform.
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card text-left">
              <div className="mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Clear and fair voting</h3>
              <p className="text-muted-foreground">
                Duplicate issues are reduced by search-first flow, and students can support existing
                concerns through transparent vote counts.
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card text-left">
              <div className="mb-4">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">One concern per student</h3>
              <p className="text-muted-foreground">
                Each student can post one concern, encouraging thoughtful submissions and giving
                equal speaking space.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 TownHall. A student concerns portal for Rishihood University.</p>
        </div>
      </footer>
    </div>
  );
}
