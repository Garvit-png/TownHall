"use client";

import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Users, FileText, CheckCircle, Clock, ChevronUp, Trash2, Eye } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "OPEN", label: "Open" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
];

export default function AdminPage() {
  const { data: session, status } = useSession();
  const [concerns, setConcerns] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [solutionText, setSolutionText] = useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const isAdmin = session?.user?.email ? (session.user as any).role === "ADMIN" : false;

  useEffect(() => {
    if (status === "authenticated" && isAdmin) {
      fetchConcerns();
    } else if (status === "authenticated" && !isAdmin) {
      setLoading(false);
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status, isAdmin, selectedStatus]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatus]);

  const fetchConcerns = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/concerns?status=${selectedStatus}`);
      const data = await res.json();
      if (data.success) {
        setConcerns(data.data);
        setStats(data.stats);
      } else {
        setError(data.error || "Failed to load concerns");
      }
    } catch (err) {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/admin/concerns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          proposed_solution: solutionText[id] || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setConcerns((prev) =>
          prev.map((c) => c.id === id ? { ...c, ...data.data } : c)
        );
      }
    } finally {
      setUpdating(null);
    }
  };

  const deleteConcern = async (id: string) => {
    if (!confirm("Delete this concern? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await fetch(`/api/admin/concerns/${id}`, { method: "DELETE" });
      setConcerns((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  // Not signed in
  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-light">Admin Access Required</h1>
            <p className="text-muted-foreground text-sm">Sign in with your admin account to continue.</p>
            <Button onClick={() => signIn("google", { callbackUrl: "/admin" })}>Sign In</Button>
          </div>
        </div>
      </div>
    );
  }

  // Not admin
  if (status === "authenticated" && !isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <h1 className="text-2xl font-light">Access Denied</h1>
            <p className="text-muted-foreground text-sm">You don't have admin privileges.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">Admin Portal</p>
          <h1 className="text-3xl font-light">TownHall Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage concerns, update statuses, view student identities.
          </p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
            {[
              { label: "Total", value: stats.total, icon: FileText, color: "text-foreground" },
              { label: "Open", value: stats.open, icon: Clock, color: "text-blue-500" },
              { label: "In Review", value: stats.under_review, icon: Eye, color: "text-yellow-500" },
              { label: "Resolved", value: stats.resolved, icon: CheckCircle, color: "text-green-500" },
              { label: "Students", value: stats.students, icon: Users, color: "text-primary" },
            ].map((s) => (
              <div key={s.label} className="border border-border/60 rounded-lg p-4 bg-card">
                <div className="flex items-center gap-2 mb-1">
                  <s.icon className={cn("h-4 w-4", s.color)} />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-2xl font-semibold">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[{ value: "all", label: "All" }, ...STATUS_OPTIONS].map((s) => (
            <button
              key={s.value}
              onClick={() => setSelectedStatus(s.value)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                selectedStatus === s.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border/60 text-muted-foreground hover:text-foreground"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Concerns Table */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="text-center py-16 space-y-4">
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={fetchConcerns} variant="outline">
              Try Again
            </Button>
          </div>
        ) : concerns.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="font-light">No concerns found</p>
          </div>
        ) : (
          <>
          <div className="space-y-3">
            {concerns.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((concern) => (
              <div key={concern.id} className="border border-border/60 rounded-lg bg-card overflow-hidden">
                {/* Main Row */}
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Vote count */}
                    <div className="flex flex-col items-center shrink-0 pt-0.5">
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-primary">{concern.vote_count}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <h3 className="font-medium text-primary">{concern.title}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {CATEGORY_LABELS[concern.category]}
                          </p>
                        </div>
                        <Badge variant="outline" className={cn("text-xs border-0 shrink-0", STATUS_COLORS[concern.status])}>
                          {STATUS_LABELS[concern.status]}
                        </Badge>
                      </div>

                      <p className="text-sm text-foreground/70 mt-2 line-clamp-2">{concern.description}</p>

                      {/* Identity - Admin only */}
                      <div className="mt-2 flex items-center gap-2 p-2 rounded-md bg-muted/40 border border-border/40">
                        <Eye className="h-3.5 w-3.5 text-primary shrink-0" />
                        <div>
                          <span className="text-xs font-medium">{concern.author_name || "Unknown"}</span>
                          <span className="text-xs text-muted-foreground ml-2">{concern.author_email}</span>
                        </div>
                        <span className="ml-auto text-xs text-muted-foreground">{concern.comment_count} comments</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="border-t border-border/40 px-4 py-3 bg-muted/20 flex items-center gap-2 flex-wrap">
                  {/* Status Dropdown */}
                  <select
                    value={concern.status}
                    onChange={(e) => updateStatus(concern.id, e.target.value)}
                    disabled={updating === concern.id}
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>

                  {/* Add Solution Button */}
                  <button
                    onClick={() => setExpandedId(expandedId === concern.id ? null : concern.id)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded border border-border/60"
                  >
                    {concern.proposed_solution ? "Edit Solution" : "+ Add Solution"}
                  </button>

                  {/* View Details Button */}
                  <a
                    href={`/concerns/${concern.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:text-primary/80 transition-colors px-2 py-1 rounded border border-border/60"
                  >
                    View & Comment
                  </a>

                  {updating === concern.id && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}

                  {/* Delete */}
                  <button
                    onClick={() => deleteConcern(concern.id)}
                    disabled={deleting === concern.id}
                    className="ml-auto text-xs text-destructive hover:text-destructive/80 transition-colors flex items-center gap-1"
                  >
                    {deleting === concern.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </button>
                </div>

                {/* Proposed Solution Input */}
                {expandedId === concern.id && (
                  <div className="border-t border-border/40 p-4 bg-muted/10">
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      Proposed Solution
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Add a proposed solution or admin response..."
                      defaultValue={concern.proposed_solution || ""}
                      onChange={(e) => setSolutionText({ ...solutionText, [concern.id]: e.target.value })}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                    />
                    <Button
                      size="sm"
                      className="mt-2 text-xs"
                      onClick={() => {
                        updateStatus(concern.id, concern.status);
                        setExpandedId(null);
                      }}
                    >
                      Save Solution
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {concerns.length > itemsPerPage && (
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
                {Array.from({ length: Math.ceil(concerns.length / itemsPerPage) }, (_, i) => i + 1).map(pageNum => (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                    className="w-10"
                  >
                    {pageNum}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(concerns.length / itemsPerPage), p + 1))}
                disabled={currentPage >= Math.ceil(concerns.length / itemsPerPage)}
              >
                Next
              </Button>
              
              <span className="text-sm text-muted-foreground ml-2">
                Page {currentPage} of {Math.ceil(concerns.length / itemsPerPage)}
              </span>
            </div>
          )}
          </>
        )}
      </main>
    </div>
  );
}
