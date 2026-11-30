"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import { cn } from "@/lib/utils";

type Concern = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  vote_count: number;
  comment_count: number;
  created_at: string;
};

type GroupedConcerns = {
  pending: Concern[];
  inProgress: Concern[];
  resolved: Concern[];
};

export default function ProgressPage() {
  const router = useRouter();
  const [concerns, setConcerns] = useState<GroupedConcerns>({
    pending: [],
    inProgress: [],
    resolved: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/progress");
      const data = await res.json();
      if (data.success) {
        setConcerns(data.data);
      } else {
        setError(data.error || "Failed to load progress");
      }
    } catch (err) {
      console.error("Failed to fetch progress:", err);
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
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

  const renderConcernCard = (concern: Concern) => (
    <div
      key={concern.id}
      onClick={() => router.push(`/concerns/${concern.id}`)}
      className="bg-card border border-border/60 rounded-lg p-4 hover:border-border transition-colors cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <Badge
          variant="outline"
          className={cn("text-xs border-0", STATUS_COLORS[concern.status])}
        >
          {STATUS_LABELS[concern.status]}
        </Badge>
        <span className="text-xs text-muted-foreground/60 shrink-0">
          {timeAgo(concern.created_at)}
        </span>
      </div>

      <h3 className="text-sm font-semibold text-foreground mb-2 line-clamp-2">
        {concern.title}
      </h3>

      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
        {concern.description}
      </p>

      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant="outline" className="text-xs font-normal border-border/60">
          {CATEGORY_LABELS[concern.category]}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {concern.vote_count} votes
        </span>
        <span className="text-xs text-muted-foreground/60">·</span>
        <span className="text-xs text-muted-foreground">
          {concern.comment_count} comments
        </span>
      </div>
    </div>
  );

  const paginateArray = (arr: Concern[]) => {
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return arr.slice(start, end);
  };

  const getTotalPages = (arr: Concern[]) => Math.ceil(arr.length / itemsPerPage);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">
            Town Hall
          </p>
          <h1 className="text-3xl font-light mb-1">Progress Board</h1>
          <p className="text-sm text-muted-foreground">
            Track how issues are moving forward. Click any card to read the full description and latest updates.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="text-center py-16 space-y-4">
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={fetchProgress} variant="outline">
              Try Again
            </Button>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Yet to Start Column */}
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Yet to Start</h2>
                <Badge variant="outline" className="text-xs">
                  {concerns.pending.length}
                </Badge>
              </div>
              {concerns.pending.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nothing here yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {paginateArray(concerns.pending).map(renderConcernCard)}
                </div>
              )}
            </div>

            {/* In Progress Column */}
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">In Progress</h2>
                <Badge variant="outline" className="text-xs">
                  {concerns.inProgress.length}
                </Badge>
              </div>
              {concerns.inProgress.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nothing here yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {paginateArray(concerns.inProgress).map(renderConcernCard)}
                </div>
              )}
            </div>

            {/* Closed Column */}
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Closed</h2>
                <Badge variant="outline" className="text-xs">
                  {concerns.resolved.length}
                </Badge>
              </div>
              {concerns.resolved.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nothing here yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {paginateArray(concerns.resolved).map(renderConcernCard)}
                </div>
              )}
            </div>
          </div>

          {/* Pagination Controls */}
          {(concerns.pending.length > itemsPerPage || 
            concerns.inProgress.length > itemsPerPage || 
            concerns.resolved.length > itemsPerPage) && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.max(
                  getTotalPages(concerns.pending),
                  getTotalPages(concerns.inProgress),
                  getTotalPages(concerns.resolved)
                ) }, (_, i) => i + 1).map(pageNum => (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPage(pageNum)}
                    className="w-10"
                  >
                    {pageNum}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={page >= Math.max(
                  getTotalPages(concerns.pending),
                  getTotalPages(concerns.inProgress),
                  getTotalPages(concerns.resolved)
                )}
              >
                Next
              </Button>
              
              <span className="text-sm text-muted-foreground ml-2">
                Page {page}
              </span>
            </div>
          )}
        </>
        )}
      </main>
    </div>
  );
}
