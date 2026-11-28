"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronUp, MessageCircle, Share2, Loader2 } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import { cn } from "@/lib/utils";
import { useSession, signIn } from "next-auth/react";

export default function ConcernDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [concern, setConcern] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchConcern = async () => {
      try {
        const res = await fetch(`/api/concerns/${params.id}`);
        const data = await res.json();
        if (data.success) {
          setConcern(data.data);
        } else {
          setNotFound(true);
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchConcern();
  }, [params.id]);

  const handleVote = async () => {
    if (!session) {
      signIn("google", { callbackUrl: `/concerns/${params.id}` });
      return;
    }
    setVoting(true);
    // Optimistic
    setConcern((prev: any) => ({
      ...prev,
      vote_count: prev.has_voted ? prev.vote_count - 1 : prev.vote_count + 1,
      has_voted: !prev.has_voted,
    }));

    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concernId: params.id }),
      });
      const data = await res.json();
      if (data.success) {
        setConcern((prev: any) => ({ ...prev, vote_count: data.voteCount, has_voted: data.hasVoted }));
      }
    } catch {
      // revert
      setConcern((prev: any) => ({
        ...prev,
        vote_count: prev.has_voted ? prev.vote_count - 1 : prev.vote_count + 1,
        has_voted: !prev.has_voted,
      }));
    } finally {
      setVoting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (notFound || !concern) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <p className="text-lg font-light">Concern not found</p>
            <Button variant="outline" onClick={() => router.push("/concerns")}>Back to concerns</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to concerns
        </button>

        {/* Concern Card */}
        <div className="border border-border/60 rounded-lg p-6 bg-card">
          {/* Meta */}
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <Badge variant="outline" className={cn("text-xs border-0", STATUS_COLORS[concern.status])}>
              {STATUS_LABELS[concern.status]}
            </Badge>
            <Badge variant="outline" className="text-xs font-normal border-border/60">
              {CATEGORY_LABELS[concern.category]}
            </Badge>
            <span className="text-xs text-muted-foreground ml-auto">{timeAgo(concern.created_at)}</span>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-semibold text-primary mb-4">{concern.title}</h1>

          {/* Description */}
          <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">
            {concern.description}
          </p>

          {/* Proposed Solution */}
          {concern.proposed_solution && (
            <div className="mt-6 border-l-2 border-primary/40 pl-4">
              <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">Proposed Solution</p>
              <p className="text-sm text-muted-foreground">{concern.proposed_solution}</p>
            </div>
          )}

          <p className="text-xs text-muted-foreground mt-6 italic">Student posts stay anonymous here</p>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-6 pt-6 border-t border-border/60">
            <button
              onClick={handleVote}
              disabled={voting}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition-colors",
                concern.has_voted
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 hover:border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {voting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronUp className="h-4 w-4" />}
              {concern.has_voted ? "Voted" : "Vote"} · {concern.vote_count}
            </button>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              {concern.comment_count} comments
            </div>

            <button
              onClick={handleShare}
              className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Share2 className="h-4 w-4" />
              {copied ? "Copied!" : "Share"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
