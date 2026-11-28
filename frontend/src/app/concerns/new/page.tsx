"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, MAX_TITLE_LENGTH, MAX_DESCRIPTION_LENGTH } from "@/constants";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_OPTIONS = [
  { value: "ADMINISTRATION", label: "Administration" },
  { value: "INFRASTRUCTURE", label: "Infrastructure" },
  { value: "ACADEMICS", label: "Academics" },
  { value: "HOSTEL", label: "Hostel" },
  { value: "FOOD", label: "Food & Dining" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "LIBRARY", label: "Library" },
  { value: "SPORTS", label: "Sports" },
  { value: "EVENTS", label: "Events" },
  { value: "OTHER", label: "Other" },
];

export default function NewConcernPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [proposedSolution, setProposedSolution] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const isValid = title.length >= 10 && description.length >= 20 && category !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setSuccess(true);
    setError("");

    // Show success state for half a second, then redirect
    setTimeout(() => {
      router.push("/concerns?posted=true");
    }, 500);

    // Continue posting in background
    try {
      const res = await fetch("/api/concerns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category, proposedSolution: proposedSolution.trim() || null }),
      });

      const data = await res.json();

      if (!res.ok) {
        // If fails, go back to form with error
        router.push(`/concerns/new?error=${encodeURIComponent(data.error || "Something went wrong")}`);
        return;
      }
    } catch (err) {
      // If fails, go back to form with error
      router.push("/concerns/new?error=Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to concerns
        </button>

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">New Concern</p>
          <h1 className="text-3xl font-light">Post your concern</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Search existing concerns first. Post only if yours is not already listed.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Title</label>
              <span className={cn(
                "text-xs",
                title.length > MAX_TITLE_LENGTH ? "text-destructive" : "text-muted-foreground"
              )}>
                {title.length}/{MAX_TITLE_LENGTH}
              </span>
            </div>
            <Input
              placeholder="e.g. Campus should be 24x7"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE_LENGTH}
              className={cn(title.length > 0 && title.length < 10 && "border-destructive/50")}
            />
            {title.length > 0 && title.length < 10 && (
              <p className="text-xs text-muted-foreground">Minimum 10 characters</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select a category...</option>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Description</label>
              <span className={cn(
                "text-xs",
                description.length > MAX_DESCRIPTION_LENGTH ? "text-destructive" : "text-muted-foreground"
              )}>
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <textarea
              placeholder="Describe your concern in detail. What is the issue? How does it affect students?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={MAX_DESCRIPTION_LENGTH}
              rows={6}
              className={cn(
                "w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none",
                description.length > 0 && description.length < 20 && "border-destructive/50"
              )}
            />
            {description.length > 0 && description.length < 20 && (
              <p className="text-xs text-muted-foreground">Minimum 20 characters</p>
            )}
          </div>

          {/* Proposed Solution */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Proposed Solution <span className="text-muted-foreground font-normal">(Optional)</span></label>
              <span className="text-xs text-muted-foreground">
                {proposedSolution.length}/500
              </span>
            </div>
            <textarea
              placeholder="Do you have a solution in mind? Share your ideas here..."
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              maxLength={500}
              rows={4}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Info */}
          <div className="rounded-md bg-muted/50 border border-border/60 px-4 py-3 text-xs text-muted-foreground">
            Your concern will be posted <strong>anonymously</strong>. Only admins can see your identity.
            You can post one concern every 4 hours.
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid || loading}
              className="flex-1"
            >
              {success ? "✓ Posted!" : loading ? "Posting..." : "Post Concern"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
