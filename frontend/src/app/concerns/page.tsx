"use client";

import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, ChevronUp, MessageCircle, Plus, Loader2 } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import type { SortOption, FilterOption } from "@/types";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";

const MOCK_CONCERNS = [
  {
    id: "1",
    title: "Campus should be 24x7",
    description: "24x7 campus can help learners in accessing amenities of university and help students do productive work, network, meet together.",
    category: "ADMINISTRATION",
    status: "OPEN",
    voteCount: 575,
    commentCount: 12,
    proposedSolution: "24x7 campus with genuine regulations.",
    createdAt: new Date("2024-11-01"),
    hasVoted: false,
  },
  {
    id: "2",
    title: "Better food quality in mess",
    description: "The mess food quality has degraded significantly. Students are falling sick frequently.",
    category: "FOOD",
    status: "UNDER_REVIEW",
    voteCount: 432,
    commentCount: 8,
    proposedSolution: null,
    createdAt: new Date("2024-11-05"),
    hasVoted: false,
  },
  {
    id: "3",
    title: "Library should stay open till midnight",
    description: "Many students need access to library resources during late night study sessions.",
    category: "LIBRARY",
    status: "IN_PROGRESS",
    voteCount: 310,
    commentCount: 5,
    proposedSolution: "Extend library hours to 12 AM on weekdays.",
    createdAt: new Date("2024-11-10"),
    hasVoted: false,
  },
  {
    id: "4",
    title: "Faster WiFi on campus",
    description: "Internet speeds are extremely slow during peak hours making it impossible to attend online classes.",
    category: "INFRASTRUCTURE",
    status: "OPEN",
    voteCount: 289,
    commentCount: 20,
    proposedSolution: null,
    createdAt: new Date("2024-11-12"),
    hasVoted: false,
  },
  {
    id: "5",
    title: "More sports equipment needed",
    description: "The sports complex lacks proper equipment. Students have to wait for long hours to use basic equipment.",
    category: "SPORTS",
    status: "OPEN",
    voteCount: 198,
    commentCount: 3,
    proposedSolution: null,
    createdAt: new Date("2024-11-15"),
    hasVoted: false,
  },
];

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

export default function ConcernsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("votes");
  const [filter, setFilter] = useState<FilterOption>("all");
  const [concerns, setConcerns] = useState(MOCK_CONCERNS);
  const [votingId, setVotingId] = useState<string | null>(null);

  const filtered = concerns
    .filter((c) => {
      const matchSearch =
        search === "" ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = category === "all" || c.category === category;
      const matchFilter =
        filter === "all" ||
        (filter === "resolved" && c.status === "RESOLVED") ||
        (filter === "pending" && c.status === "OPEN") ||
        (filter === "trending" && c.voteCount > 200);
      return matchSearch && matchCategory && matchFilter;
    })
    .sort((a, b) => {
      if (sort === "votes") return b.voteCount - a.voteCount;
      if (sort === "recent") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sort === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sort === "comments") return b.commentCount - a.commentCount;
      return 0;
    });

  const handleVote = async (id: string) => {
    if (!session) {
      signIn("google", { callbackUrl: "/concerns" });
      return;
    }
    setVotingId(id);
    setConcerns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, voteCount: c.hasVoted ? c.voteCount - 1 : c.voteCount + 1, hasVoted: !c.hasVoted }
          : c
      )
    );
    setVotingId(null);
  };

  const timeAgo = (date: Date) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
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
            <p className="text-sm text-muted-foreground">
              Sign in to post concerns and vote.
            </p>
            <Button size="sm" onClick={() => signIn("google", { callbackUrl: "/concerns" })}>
              Sign In
            </Button>
          </div>
        )}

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
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterOption)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {FILTER_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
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
            All concerns <span className="text-foreground font-medium">({filtered.length})</span>
          </p>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg font-light">No concerns found</p>
              <p className="text-sm mt-1">Try a different search or filter</p>
            </div>
          ) : (
            filtered.map((concern, index) => (
              <div
                key={concern.id}
                className="border border-border/60 rounded-lg p-5 bg-card hover:border-border transition-colors"
              >
                <div className="flex gap-4">
                  {/* Vote Button */}
                  <div className="flex flex-col items-center gap-0.5 shrink-0 pt-0.5">
                    <button
                      onClick={() => handleVote(concern.id)}
                      disabled={votingId === concern.id}
                      className="flex flex-col items-center gap-0.5 group"
                    >
                      {votingId === concern.id ? (
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      ) : (
                        <ChevronUp className={cn(
                          "h-5 w-5 transition-colors",
                          concern.hasVoted ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                        )} />
                      )}
                      <span className={cn(
                        "text-sm font-medium tabular-nums",
                        concern.hasVoted ? "text-primary" : "text-muted-foreground"
                      )}>
                        {concern.voteCount}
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
                      <span className="text-xs text-muted-foreground/60">{timeAgo(concern.createdAt)}</span>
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
                        <span>{concern.commentCount} comments</span>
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
