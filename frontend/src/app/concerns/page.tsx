"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, ChevronUp, MessageCircle, Plus } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import type { Concern, Category, SortOption, FilterOption } from "@/types";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

// Mock data for now
const MOCK_CONCERNS: Concern[] = [
  {
    id: "1",
    title: "Campus should be 24x7",
    description: "24x7 campus can help learners in accessing amenities of university and help students do productive work, network, meet together.",
    category: "ADMINISTRATION",
    status: "OPEN",
    voteCount: 575,
    commentCount: 12,
    authorId: "user1",
    proposedSolution: "24x7 campus with genuine regulations.",
    resolvedAt: null,
    createdAt: new Date("2024-11-01"),
    updatedAt: new Date("2024-11-01"),
    hasVoted: true,
  },
  {
    id: "2",
    title: "Better food quality in mess",
    description: "The mess food quality has degraded significantly. Students are falling sick frequently.",
    category: "FOOD",
    status: "UNDER_REVIEW",
    voteCount: 432,
    commentCount: 8,
    authorId: "user2",
    proposedSolution: null,
    resolvedAt: null,
    createdAt: new Date("2024-11-05"),
    updatedAt: new Date("2024-11-05"),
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
    authorId: "user3",
    proposedSolution: "Extend library hours to 12 AM on weekdays.",
    resolvedAt: null,
    createdAt: new Date("2024-11-10"),
    updatedAt: new Date("2024-11-10"),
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
    authorId: "user4",
    proposedSolution: null,
    resolvedAt: null,
    createdAt: new Date("2024-11-12"),
    updatedAt: new Date("2024-11-12"),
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
    authorId: "user5",
    proposedSolution: null,
    resolvedAt: null,
    createdAt: new Date("2024-11-15"),
    updatedAt: new Date("2024-11-15"),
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
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("votes");
  const [filter, setFilter] = useState<FilterOption>("all");
  const [concerns, setConcerns] = useState<Concern[]>(MOCK_CONCERNS);
  const [votes, setVotes] = useState<Record<string, boolean>>({});

  // Filter and sort concerns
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

  const handleVote = (id: string) => {
    setVotes((prev) => ({ ...prev, [id]: !prev[id] }));
    setConcerns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, voteCount: votes[id] ? c.voteCount - 1 : c.voteCount + 1, hasVoted: !votes[id] }
          : c
      )
    );
  };

  const timeAgo = (date: Date) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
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
              onClick={() => router.push("/concerns/new")}
              className="shrink-0 hidden sm:flex"
            >
              <Plus className="h-4 w-4 mr-1" />
              Post concern
            </Button>
          </div>
        </div>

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
          onClick={() => router.push("/concerns/new")}
          className="w-full mb-6 sm:hidden"
        >
          <Plus className="h-4 w-4 mr-1" />
          Post concern
        </Button>

        {/* Concerns List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-light text-muted-foreground">
              All concerns <span className="text-foreground">({filtered.length})</span>
            </h2>
          </div>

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
                  <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                    <button
                      onClick={() => handleVote(concern.id)}
                      className={cn(
                        "flex flex-col items-center gap-0.5 group",
                      )}
                    >
                      <ChevronUp
                        className={cn(
                          "h-5 w-5 transition-colors",
                          concern.hasVoted || votes[concern.id]
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                      <span
                        className={cn(
                          "text-sm font-medium tabular-nums",
                          concern.hasVoted || votes[concern.id]
                            ? "text-primary"
                            : "text-muted-foreground"
                        )}
                      >
                        {concern.voteCount}
                      </span>
                    </button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground font-medium">
                          ISSUE #{String(index + 1).padStart(2, "0")}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn("text-xs", STATUS_COLORS[concern.status])}
                        >
                          {STATUS_LABELS[concern.status]}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {timeAgo(concern.createdAt)}
                      </span>
                    </div>

                    <Link href={`/concerns/${concern.id}`}>
                      <h3 className="text-base font-medium mt-1 hover:text-primary transition-colors cursor-pointer">
                        {concern.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {concern.description}
                    </p>

                    <div className="flex items-center gap-4 mt-3">
                      <Badge variant="outline" className="text-xs font-normal">
                        {CATEGORY_LABELS[concern.category]}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageCircle className="h-3.5 w-3.5" />
                        {concern.commentCount}
                      </div>
                      <span className="text-xs text-muted-foreground italic">
                        Student posts stay anonymous
                      </span>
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
