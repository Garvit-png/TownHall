"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

type TransitionVariant = "circle" | "square" | "diamond" | "star";

function getClipPaths(
  variant: TransitionVariant,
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

  if (variant === "circle") {
    return [
      `circle(0% at ${pt(cx, cy)})`,
      `circle(${toR(maxRadius * 1.05)} at ${pt(cx, cy)})`,
    ];
  }
  if (variant === "diamond") {
    const R = maxRadius * Math.SQRT2;
    const end = [pt(cx, cy - R), pt(cx + R, cy), pt(cx, cy + R), pt(cx - R, cy)].join(", ");
    return [`polygon(${[pt(cx, cy), pt(cx, cy), pt(cx, cy), pt(cx, cy)].join(", ")})`, `polygon(${end})`];
  }
  if (variant === "square") {
    const s = Math.max(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) * 1.05;
    const end = [pt(cx - s, cy - s), pt(cx + s, cy - s), pt(cx + s, cy + s), pt(cx - s, cy + s)].join(", ");
    return [`polygon(${[pt(cx, cy), pt(cx, cy), pt(cx, cy), pt(cx, cy)].join(", ")})`, `polygon(${end})`];
  }
  // star
  const R = maxRadius * Math.SQRT2 * 1.03;
  const inner = 0.42;
  const star = (r: number) => {
    const v: string[] = [];
    for (let i = 0; i < 5; i++) {
      const oa = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      v.push(pt(cx + r * Math.cos(oa), cy + r * Math.sin(oa)));
      const ia = oa + Math.PI / 5;
      v.push(pt(cx + r * inner * Math.cos(ia), cy + r * inner * Math.sin(ia)));
    }
    return `polygon(${v.join(", ")})`;
  };
  return [star(R * 0.025), star(R)];
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTransitioningRef = useRef(false);

  useEffect(() => setMounted(true), []);

  const toggle = useCallback(() => {
    const button = buttonRef.current;
    if (!button || isTransitioningRef.current) return;

    const isDark = resolvedTheme === "dark";
    const newTheme = isDark ? "light" : "dark";

    // Mobile ya no animation support — directly switch
    const isMobile = window.matchMedia("(hover: none)").matches;
    if (typeof document.startViewTransition !== "function" || isMobile) {
      setTheme(newTheme);
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { top, left, width, height } = button.getBoundingClientRect();
    const cx = left + width / 2;
    const cy = top + height / 2;
    const maxRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));

    const [from, to] = getClipPaths("circle", cx, cy, maxRadius, vw, vh);

    const root = document.documentElement;
    root.style.setProperty("--theme-vt-duration", "400ms");
    root.style.setProperty("--theme-vt-clip-from", from);

    isTransitioningRef.current = true;
    const cleanup = () => {
      isTransitioningRef.current = false;
      root.style.removeProperty("--theme-vt-duration");
      root.style.removeProperty("--theme-vt-clip-from");
    };
    setTimeout(cleanup, 500);

    const transition = document.startViewTransition(() => {
      setTheme(newTheme);
    });

    transition?.ready
      ?.then(() => {
        document.documentElement.animate(
          { clipPath: [from, to] },
          {
            duration: 400,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});

    transition?.finished?.finally(cleanup).catch(() => {});
  }, [resolvedTheme, setTheme]);

  if (!mounted) {
    return <button className={className}><Sun className="h-4 w-4" /></button>;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      className={cn(className)}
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
