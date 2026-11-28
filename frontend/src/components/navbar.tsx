"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/concerns", label: "Concerns" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3">
          <Image
            src="/rishi.png"
            alt="Rishihood University"
            width={36}
            height={36}
            className="object-contain"
          />
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight">TownHall</span>
            <span className="text-xs text-muted-foreground leading-tight">Rishihood University</span>
          </div>
        </Link>

        {/* Nav Links + Actions */}
        <div className="flex items-center space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm transition-colors hover:text-foreground hidden sm:block",
                pathname === link.href
                  ? "text-foreground font-medium"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
          <ThemeToggle className="p-2 rounded-full hover:bg-accent transition-colors" />
          <Button
            size="sm"
            variant="outline"
            className="text-xs hidden sm:flex"
            onClick={() => window.location.href = "/api/auth/signin/google?callbackUrl=/concerns"}
          >
            Sign In
          </Button>
        </div>
      </div>
    </nav>
  );
}
