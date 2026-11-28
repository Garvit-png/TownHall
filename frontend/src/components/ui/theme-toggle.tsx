"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

function getCircleClipPaths(
  cx: number,
  cy: number,
  maxRadius: number,
  vw: number,
  vh: number
): [string, string] {
  const toX = (x: number) => `${(x / vw) * 100}%`;
  const toY = (y: number) => `${(y / vh) * 100}%`;
  const pt = (x: number, y: number) => `${toX(x)} ${toY(y)}`;
  const toR = (r: number) =>
    `${(r / (Math.hypot(vw, vh) / Math.SQRT2)) * 100}%`;
  return [
    `circle(0% at ${pt(cx, cy)})`,
    `circle(${toR(maxRadius * 1.05)} at ${pt(cx, cy)})`,
  ];
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTransitioningRef = useRef(false);

  useEffect(() => setMounted(true), []);

  const runToggle = useCallback((cx: number, cy: number) => {
    if (isTransitioningRef.current) return;

    const isDark = resolvedTheme === "dark";
    const newTheme = isDark ? "light" : "dark";

    // No View Transition API support — just switch
    if (typeof document.startViewTransition !== "function") {
      setTheme(newTheme);
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
    const [from, to] = getCircleClipPaths(cx, cy, maxRadius, vw, vh);

    const root = document.documentElement;
    root.style.setProperty("--theme-vt-duration", "600ms");
    root.style.setProperty("--theme-vt-clip-from", from);

    isTransitioningRef.current = true;
    const cleanup = () => {
      isTransitioningRef.current = false;
      root.style.removeProperty("--theme-vt-duration");
      root.style.removeProperty("--theme-vt-clip-from");
    };
    setTimeout(cleanup, 700);

    const transition = document.startViewTransition(() => {
      setTheme(newTheme);
    });

    transition?.ready
      ?.then(() => {
        document.documentElement.animate(
          { clipPath: [from, to] },
          {
            duration: 600,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});

    transition?.finished?.finally(cleanup).catch(() => {});
  }, [resolvedTheme, setTheme]);

  // Handle both click (desktop) and touch (mobile)
  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    runToggle(left + width / 2, top + height / 2);
  }, [runToggle]);

  const handleTouch = useCallback((e: React.TouchEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    if (touch) {
      runToggle(touch.clientX, touch.clientY);
    }
  }, [runToggle]);

  if (!mounted) {
    return <button className={className}><Sun className="h-4 w-4" /></button>;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      onTouchEnd={handleTouch}
      className={cn("touch-manipulation", className)}
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun className="h-4 w-4 transition-transform duration-300" />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300" />
      )}
    </button>
  );
}
