"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Loader2, CheckCircle2 } from "lucide-react";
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

const ITEMS_PER_PAGE = 5;

function ConcernsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("votes");
  const [concerns, setConcerns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingId, setVotingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [newConcernId, setNewConcernId] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Set<string>>(new Set());

  // Check for newly posted concern
  useEffect(() => {
    const newId = searchParams.get('new');
    if (newId) {
      setNewConcernId(newId);
      setShowSuccessToast(true);
      
      // Auto-hide toast after 5 seconds
      setTimeout(() => setShowSuccessToast(false), 5000);
      
      // Clear the URL parameter after 10 seconds
      setTimeout(() => {
        setNewConcernId(null);
        router.replace('/concerns', { scroll: false });
      }, 10000);
    }
  }, [searchParams, router]);

  const fetchConcerns = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        category,
        sort,
        filter: "all",
        userEmail: session?.user?.email || "",
        page: currentPage.toString(),
        limit: ITEMS_PER_PAGE.toString(),
      });
      const res = await fetch(`/api/concerns?${params}`);
      const data = await res.json();
      if (data.success) {
        setConcerns(data.data);
        setTotalPages(data.pagination?.totalPages || 1);
        console.log('Pagination:', data.pagination); // Debug
      }
    } catch (err) {
      console.error("Failed to fetch concerns:", err);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, session?.user?.email, currentPage]);

  useEffect(() => {
    fetchConcerns();
  }, [fetchConcerns]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, sort]);

  const handleVote = async (id: string) => {
    if (!session) {
      signIn("google", { callbackUrl: "/concerns" });
      return;
    }
    
    // Prevent unvoting
    const concern = concerns.find(c => c.id === id);
    if (concern?.has_voted) {
      return;
    }
    
    setVotingId(id);

    // Optimistic update
    setConcerns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, vote_count: c.vote_count + 1, has_voted: true }
          : c
      )
    );

    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concernId: id }),
      });
      const data = await res.json();
      if (data.success) {
        setConcerns((prev) =>
          prev.map((c) =>
            c.id === id ? { ...c, vote_count: data.voteCount, has_voted: data.hasVoted } : c
          )
        );
      }
    } catch {
      // Revert optimistic update on error
      fetchConcerns();
    } finally {
      setVotingId(null);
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
        {/* Success Toast */}
        {showSuccessToast && (
          <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-top-2">
            <div className="rounded-lg border border-green-500/50 bg-green-500/10 px-4 py-3 shadow-lg flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-900 dark:text-green-100">Concern posted successfully!</p>
                <p className="text-xs text-green-700 dark:text-green-200">Your concern is now visible to everyone.</p>
              </div>
              <button
                onClick={() => setShowSuccessToast(false)}
                className="ml-4 text-green-600 hover:text-green-800"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">Concerns</p>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-light">Check existing posts first,<br />then add yours if needed</h1>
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

        {/* Search & Filters */}
        <div className="space-y-4 mb-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search concerns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Category Pills */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all border",
                    category === cat.value
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "border-border/60 text-muted-foreground hover:text-foreground hover:border-foreground/40"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Pills */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Sort By</p>
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSort(s.value as SortOption)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all border",
                    sort === s.value
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "border-border/60 text-muted-foreground hover:text-foreground hover:border-foreground/40"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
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
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground mb-2">
              All concerns <span className="text-foreground font-medium">({concerns.length} showing)</span>
            </p>
            {totalPages > 0 && (
              <p className="text-xs text-muted-foreground">
                Page {currentPage} of {totalPages} {totalPages > 1 && '(pagination active)'}
              </p>
            )}
          </div>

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
              <div 
                key={concern.id} 
                className={cn(
                  "border rounded-lg p-6 sm:p-8 bg-card hover:border-border transition-all dark:border-border/20",
                  concern.id === newConcernId 
                    ? "border-green-500/50 bg-green-500/5 animate-in fade-in duration-500" 
                    : "border-border/60"
                )}
              >
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  {/* Content */}
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs sm:text-sm text-primary/70 tracking-wide uppercase font-medium">ISSUE #{String(index + 1).padStart(2, "0")}</span>
                    </div>

                    <Link href={`/concerns/${concern.id}`}>
                      <h3 className="text-xl sm:text-2xl font-normal text-foreground hover:text-primary transition-colors cursor-pointer mb-3 leading-tight">
                        {concern.title}
                      </h3>
                    </Link>

                    <div className="mb-4">
                      <Badge variant="outline" className="text-xs font-medium text-muted-foreground border-border/60 uppercase tracking-wider">
                        {CATEGORY_LABELS[concern.category]}
                      </Badge>
                    </div>

                    <p className="text-sm sm:text-base text-foreground/70 mb-4 leading-relaxed">
                      {concern.description.length > 200 ? `${concern.description.substring(0, 200)}...` : concern.description}
                    </p>

                    {/* Proposed Solution Dropdown */}
                    {concern.proposed_solution && (
                      <div className="mb-4 pl-3 sm:pl-4 border-l-2 border-primary/30">
                        <button
                          onClick={() => {
                            const newExpanded = new Set(expandedSolutions);
                            if (newExpanded.has(concern.id)) {
                              newExpanded.delete(concern.id);
                            } else {
                              newExpanded.add(concern.id);
                            }
                            setExpandedSolutions(newExpanded);
                          }}
                          className="text-xs sm:text-sm text-foreground font-medium uppercase tracking-wide mb-2 block"
                        >
                          PROPOSED SOLUTION
                        </button>
                        {expandedSolutions.has(concern.id) && (
                          <div className="animate-in slide-in-from-top-2 duration-200">
                            <p className="text-xs sm:text-sm text-primary/80 leading-relaxed">{concern.proposed_solution.length > 150 ? `${concern.proposed_solution.substring(0, 150)}...` : concern.proposed_solution}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <Link href={`/concerns/${concern.id}`} className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
                      Open for full details and comments.
                    </Link>
                  </div>

                  {/* Vote Section - Right Side on Desktop, Bottom on Mobile */}
                  <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-4 sm:gap-2 shrink-0 w-full sm:w-auto sm:min-w-[100px] pt-4 sm:pt-1 border-t sm:border-t-0 border-border/40">
                    <div className="flex items-center gap-4 sm:flex-col sm:gap-2">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">VOTES</span>
                      <span className={cn("text-3xl sm:text-5xl font-light tabular-nums",
                        concern.has_voted ? "text-primary" : "text-foreground")}>
                        {concern.vote_count}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleVote(concern.id)} 
                      disabled={votingId === concern.id || concern.has_voted}
                      className={cn(
                        "px-4 py-1.5 rounded text-xs uppercase tracking-wider font-medium transition-colors border",
                        concern.has_voted 
                          ? "bg-primary/10 text-primary border-primary/30 cursor-not-allowed opacity-70" 
                          : "border-border/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
                      )}
                    >
                      {votingId === concern.id ? (
                        <Loader2 className="h-3 w-3 animate-spin inline" />
                      ) : concern.has_voted ? (
                        "VOTED"
                      ) : (
                        "VOTE"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                    className="w-10"
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
            
            <span className="text-sm text-muted-foreground ml-2">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ConcernsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>}>
      <ConcernsContent />
    </Suspense>
  );
}
