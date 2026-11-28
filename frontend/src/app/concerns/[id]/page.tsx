"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronUp, MessageCircle, Share2 } from "lucide-react";
import { CATEGORY_LABELS, STATUS_COLORS, STATUS_LABELS } from "@/constants";
import { cn } from "@/lib/utils";

// Mock data - will be replaced with API
const MOCK_CONCERNS: any[] = [
  {
    id: "1",
    title: "Campus should be 24x7",
    description: "24x7 campus can help learners in accessing amenities of university and help students do productive work, network, meet together and do everything in a working space rather than doing it inefficiently in their rooms.\n\nThis would significantly improve student productivity and campus life quality. Students often need to work late nights on projects and assignments.",
    category: "ADMINISTRATION",
    status: "OPEN",
    voteCount: 575,
    commentCount: 12,
    proposedSolution: "24x7 campus with genuine regulations.",
    createdAt: new Date("2024-11-01"),
  },
  {
    id: "2",
    title: "Better food quality in mess",
    description: "The mess food quality has degraded significantly over the past semester. Students are falling sick frequently due to unhygienic food preparation.\n\nThe current vendor needs to be replaced or proper quality checks need to be implemented.",
    category: "FOOD",
    status: "UNDER_REVIEW",
    voteCount: 432,
    commentCount: 8,
    proposedSolution: null,
    createdAt: new Date("2024-11-05"),
  },
  {
    id: "3",
    title: "Library should stay open till midnight",
    description: "Many students need access to library resources during late night study sessions, especially during exams.\n\nCurrently the library closes at 10 PM which is too early for students who have classes till 8 PM.",
    category: "LIBRARY",
    status: "IN_PROGRESS",
    voteCount: 310,
    commentCount: 5,
    proposedSolution: "Extend library hours to 12 AM on weekdays.",
    createdAt: new Date("2024-11-10"),
  },
];

export default function ConcernDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const concern = MOCK_CONCERNS.find((c) => c.id === params.id);
  const [voted, setVoted] = useState(false);
  const [voteCount, setVoteCount] = useState(concern?.voteCount || 0);
  const [copied, setCopied] = useState(false);

  if (!concern) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <p className="text-lg font-light">Concern not found</p>
            <Button variant="outline" onClick={() => router.push("/concerns")}>
              Back to concerns
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleVote = () => {
    setVoted(!voted);
    setVoteCount(voted ? voteCount - 1 : voteCount + 1);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              Issue #{concern.id.padStart(2, "0")}
            </span>
            <Badge variant="outline" className={cn("text-xs", STATUS_COLORS[concern.status])}>
              {STATUS_LABELS[concern.status]}
            </Badge>
            <Badge variant="outline" className="text-xs font-normal">
              {CATEGORY_LABELS[concern.category]}
            </Badge>
            <span className="text-xs text-muted-foreground ml-auto">
              {timeAgo(concern.createdAt)}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-light mb-4">{concern.title}</h1>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {concern.description}
          </p>

          {/* Proposed Solution */}
          {concern.proposedSolution && (
            <div className="mt-6 border-l-2 border-primary/40 pl-4">
              <p className="text-xs uppercase tracking-widest text-primary font-medium mb-1">
                Proposed Solution
              </p>
              <p className="text-sm text-muted-foreground">{concern.proposedSolution}</p>
            </div>
          )}

          {/* Anonymous note */}
          <p className="text-xs text-muted-foreground mt-6 italic">
            Student posts stay anonymous here
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-6 pt-6 border-t border-border/60">
            <button
              onClick={handleVote}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition-colors",
                voted
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 hover:border-border text-muted-foreground hover:text-foreground"
              )}
            >
              <ChevronUp className="h-4 w-4" />
              {voted ? "Voted" : "Vote"} · {voteCount}
            </button>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              {concern.commentCount} comments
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
