"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ChevronUp, MessageCircle, Share2, Loader2, Send } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import { cn } from "@/lib/utils";
import { useSession, signIn } from "next-auth/react";

export default function ConcernDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [concernId, setConcernId] = useState<string>("");
  const [concern, setConcern] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    params.then((p) => setConcernId(p.id));
  }, [params]);

  useEffect(() => {
    if (!concernId) return;
    
    const fetchConcern = async () => {
      try {
        const res = await fetch(`/api/concerns/${concernId}`);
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
    
    const fetchComments = async () => {
      try {
        const res = await fetch(`/api/comments?concernId=${concernId}`);
        const data = await res.json();
        if (data.success) {
          setComments(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch comments:", err);
      }
    };
    
    fetchConcern();
    fetchComments();
  }, [concernId]);

  const handleVote = async () => {
    if (!session) {
      signIn("google", { callbackUrl: `/concerns/${concernId}` });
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
        body: JSON.stringify({ concernId: concernId }),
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

  const handleSubmitComment = async () => {
    if (!session) {
      signIn("google", { callbackUrl: `/concerns/${concernId}` });
      return;
    }
    
    if (!commentText.trim()) return;
    
    setSubmitting(true);
    setCommentError("");
    
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concernId: concernId, content: commentText }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setComments([data.data, ...comments]);
        setCommentText("");
        setConcern((prev: any) => ({ ...prev, comment_count: prev.comment_count + 1 }));
      } else {
        setCommentError(data.error || "Failed to post comment");
      }
    } catch (err) {
      setCommentError("Failed to post comment");
    } finally {
      setSubmitting(false);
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

        {/* Comments Section */}
        <div className="mt-8">
          <h2 className="text-xl font-normal mb-4">Comments ({comments.length})</h2>

          {/* Add Comment */}
          {session ? (
            <div className="border border-border/60 rounded-lg p-4 bg-card mb-6">
              <Textarea
                placeholder="Add your comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={500}
                className="mb-2 min-h-[100px] resize-none"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {commentText.length}/500 characters
                </span>
                <Button
                  onClick={handleSubmitComment}
                  disabled={!commentText.trim() || submitting}
                  size="sm"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  ) : (
                    <Send className="h-4 w-4 mr-1" />
                  )}
                  Post Comment
                </Button>
              </div>
              {commentError && (
                <p className="text-xs text-destructive mt-2">{commentError}</p>
              )}
            </div>
          ) : (
            <div className="border border-border/60 rounded-lg p-4 bg-muted/30 mb-6 text-center">
              <p className="text-sm text-muted-foreground mb-3">Sign in to add comments</p>
              <Button size="sm" onClick={() => signIn("google", { callbackUrl: `/concerns/${concernId}` })}>
                Sign In
              </Button>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No comments yet. Be the first!</p>
              </div>
            ) : (
              comments.map((comment) => {
                const adminEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS?.split(",").map(e => e.trim()) || ["garvit.g25166@nst.rishihood.edu.in"];
                const isAdmin = adminEmails.includes(comment.user_email);
                const viewerIsAdmin = session?.user?.email && adminEmails.includes(session.user.email);
                
                return (
                  <div
                    key={comment.id}
                    className={cn(
                      "flex items-start gap-3",
                      isAdmin && "bg-primary/5 -mx-4 px-4 py-3 rounded-lg"
                    )}
                  >
                    {/* Avatar/Logo */}
                    <div className="shrink-0 mt-1">
                      {isAdmin ? (
                        <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center">
                          <img 
                            src="/rishi.png" 
                            alt="Admin" 
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <span className="text-xs text-muted-foreground font-medium">A</span>
                        </div>
                      )}
                    </div>

                    {/* Comment Bubble */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-muted-foreground">
                          {isAdmin ? "Admin" : (viewerIsAdmin && comment.user_name ? comment.user_name : "Anonymous")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {timeAgo(comment.created_at)}
                        </span>
                      </div>
                      <div className="rounded-2xl px-4 py-3 bg-muted/50 inline-block max-w-full">
                        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
