"use client";

import Link from "next/link";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo + Text */}
        <Link href="/" className="flex items-center space-x-3">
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
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center space-x-6">
          <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
            Home
          </Link>
          <Link href="/concerns" className="text-sm font-medium hover:text-primary transition-colors">
            Concerns
          </Link>
        </div>

        {/* Right Side */}
        <div className="flex items-center space-x-3">
          <AnimatedThemeToggler
            variant="circle"
            className="p-2 rounded-full hover:bg-accent transition-colors"
          />
          <Button size="sm" onClick={() => window.location.href = "/api/auth/signin"}>
            Sign In
          </Button>
        </div>
      </div>
    </nav>
  );
}
