"use client";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold">Theme System Demo</h1>
          <p className="text-xl text-muted-foreground">
            Click the button below to toggle between light and dark mode
          </p>
        </div>

        <div className="flex justify-center">
          <AnimatedThemeToggler 
            variant="circle"
            className="p-4 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="p-6 rounded-lg bg-card border">
            <h2 className="text-2xl font-semibold mb-2">Light Mode</h2>
            <p className="text-muted-foreground">
              Warm #FFEDD2 background with dark text
            </p>
          </div>
          <div className="p-6 rounded-lg bg-card border">
            <h2 className="text-2xl font-semibold mb-2">Dark Mode</h2>
            <p className="text-muted-foreground">
              Dark #1f1f1f background with warm text
            </p>
          </div>
        </div>

        <div className="p-6 rounded-lg bg-primary/10 border border-primary">
          <h3 className="text-xl font-semibold mb-2 text-primary">Primary Color</h3>
          <p className="text-foreground">
            Brand red #CC0033 stays consistent across both themes
          </p>
        </div>
      </div>
    </main>
  );
}
