"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, ChevronUp, MessageCircle, Plus, Loader2, CheckCircle2, X } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import type { SortOption, FilterOption } from "@/types";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession, signIn } from "next-auth/react";

const SORT_OPTIONS = [
  { value: "votes", label: "Most Votes" },
  { value: "recent", label: "Recent" },
  { value: "oldest", label: "Oldest" },
  { value: "comments", label: "Most Comments" },
];

const FILTER_OPTIONS = [
  { value: "all", label: "All Posts" },
  { value: "trending", label: "Trending" },
  { value: "resolved", label: "Resolved" },
  { value: "pending", label: "Pending" },
];

const CATEGORIES = [
  { value: "all", label: "All Categories" },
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

function SuccessBanner({ onClose }: { onClose: () => void }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (searchParams.get("posted") === "true") {
      setShow(true);
      // Remove query param from URL
      router.replace("/concerns", { scroll: false });
      // Auto-hide after 5 seconds
      setTimeout(() => setShow(false), 5000);
    }
  }, [searchParams, router]);

  if (!show) return null;

  return (
    <div className="mb-6 rounded-md border border-green-500/40 bg-green-500/10 px-4 py-3 flex items-center justify-between gap-4 animate-in slide-in-from-top-2">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-green-600" />
        <p className="text-sm text-green-700 dark:text-green-400 font-medium">Your concern has been posted successfully!</p>
      </div>
      <button onClick={() => { setShow(false); onClose(); }} className="text-green-600 hover:text-green-700">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}


export default function ConcernsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("votes");
  const [filter, setFilter] = useState<FilterOption>("all");
  const [concerns, setConcerns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConcerns = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        category,
        sort,
        filter,
        userEmail: session?.user?.email || "",
      });
      const res = await fetch(`/api/concerns?${params}`);
      const data = await res.json();
      if (data.success) {
        setConcerns(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch concerns:", err);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, filter, session?.user?.email]);

  useEffect(() => {
    fetchConcerns();
  }, [fetchConcerns]);

  const handleVote = async (id: string) => {
    if (!session) {
      signIn("google", { callbackUrl: "/concerns" });
      return;
    }

    // Instant optimistic update - no loading state needed
    setConcerns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, vote_count: c.has_voted ? c.vote_count - 1 : c.vote_count + 1, has_voted: !c.has_voted }
          : c
      )
    );

    // Background API call
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concernId: id }),
      });
      const data = await res.json();
      if (data.success) {
        // Sync with server response
        setConcerns((prev) =>
          prev.map((c) =>
            c.id === id ? { ...c, vote_count: data.voteCount, has_voted: data.hasVoted } : c
          )
        );
      } else {
        // Revert on error
        setConcerns((prev) =>
          prev.map((c) =>
            c.id === id
              ? { ...c, vote_count: c.has_voted ? c.vote_count + 1 : c.vote_count - 1, has_voted: !c.has_voted }
              : c
          )
        );
      }
    } catch {
      // Revert on error
      setConcerns((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, vote_count: c.has_voted ? c.vote_count + 1 : c.vote_count - 1, has_voted: !c.has_voted }
            : c
        )
      );
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor(diff / (1000 * 60));
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">Concerns</p>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-light">Check existing posts first,<br />then add yours if needed</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Search for your concern. If someone already posted it, vote for theirs.
              </p>
            </div>
            <Button
              onClick={() => session ? router.push("/concerns/new") : signIn("google", { callbackUrl: "/concerns/new" })}
              className="shrink-0 hidden sm:flex"
            >
              <Plus className="h-4 w-4 mr-1" />
              Post concern
            </Button>
          </div>
        </div>

        {/* Guest banner */}
        {!session && (
          <div className="mb-6 rounded-md border border-border/60 bg-muted/30 px-4 py-3 flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">Sign in to post concerns and vote.</p>
            <Button size="sm" onClick={() => signIn("google", { callbackUrl: "/concerns" })}>
              Sign In
            </Button>
          </div>
        )}

        {/* Success banner */}
        <Suspense fallback={null}>
          <SuccessBanner onClose={() => {}} />
        </Suspense>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search concerns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select value={filter} onChange={(e) => setFilter(e.target.value as FilterOption)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
            {FILTER_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>

        {/* Mobile Post Button */}
        <Button
          onClick={() => session ? router.push("/concerns/new") : signIn("google", { callbackUrl: "/concerns/new" })}
          className="w-full mb-6 sm:hidden"
        >
          <Plus className="h-4 w-4 mr-1" />
          Post concern
        </Button>

        {/* Concerns List */}
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground mb-2">
            All concerns <span className="text-foreground font-medium">({concerns.length})</span>
          </p>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : concerns.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg font-light">No concerns found</p>
              <p className="text-sm mt-1">Be the first to post one!</p>
            </div>
          ) : (
            concerns.map((concern, index) => (
              <div key={concern.id} className="border border-border/60 rounded-lg p-5 bg-card hover:border-border transition-colors">
                <div className="flex gap-4">
                  {/* Vote Button */}
                  <div className="flex flex-col items-center gap-0.5 shrink-0 pt-0.5">
                    <button onClick={() => handleVote(concern.id)}
                      className="flex flex-col items-center gap-0.5 group">
                      <ChevronUp className={cn("h-5 w-5 transition-colors",
                        concern.has_voted ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                      <span className={cn("text-sm font-medium tabular-nums transition-colors",
                        concern.has_voted ? "text-primary" : "text-muted-foreground")}>
                        {concern.vote_count}
                      </span>
                    </button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground/70 tracking-wide">ISSUE #{String(index + 1).padStart(2, "0")}</span>
                        <Badge variant="outline" className={cn("text-xs border-0", STATUS_COLORS[concern.status])}>
                          {STATUS_LABELS[concern.status]}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground/60">{timeAgo(concern.created_at)}</span>
                    </div>

                    <Link href={`/concerns/${concern.id}`}>
                      <h3 className="text-base font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer mt-0.5">
                        {concern.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-foreground/70 mt-1.5 line-clamp-2 leading-relaxed">
                      {concern.description}
                    </p>

                    <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/40">
                      <Badge variant="outline" className="text-xs font-normal text-muted-foreground border-border/60">
                        {CATEGORY_LABELS[concern.category]}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground/70">
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{concern.comment_count} comments</span>
                      </div>
                      <span className="text-xs text-muted-foreground/50 italic ml-auto">Anonymous</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
