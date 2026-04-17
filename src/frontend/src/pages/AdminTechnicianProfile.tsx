import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  Loader2,
  Package,
  Star,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IssueFlag } from "../backend";
import {
  useIssueTicket,
  useSetTechnicianRating,
  useTechnicianProfile,
} from "../hooks/useBackend";
import type { TechnicianIssueEntry } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const flagColors: Record<IssueFlag, string> = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Electrical]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Software]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Performance]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border",
};

function scoreLabel(score: number) {
  if (score >= 4.5) return "Excellent";
  if (score >= 3.5) return "Very Good";
  if (score >= 2.5) return "Good";
  if (score >= 1.5) return "Needs Improvement";
  return "Poor";
}

function scoreColorClass(score: number) {
  if (score >= 4) return "text-green-600 bg-green-50 border-green-200";
  if (score >= 3) return "text-yellow-700 bg-yellow-50 border-yellow-200";
  return "text-orange-700 bg-orange-50 border-orange-200";
}

// ─── Star Selector ────────────────────────────────────────────────────────────

function StarSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;
  return (
    <div className="flex items-center gap-1" aria-label="Select rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={`text-3xl transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ${
            n <= active ? "text-yellow-500" : "text-muted-foreground/30"
          }`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ─── Star Display ─────────────────────────────────────────────────────────────

function StarDisplay({
  score,
  size = "md",
}: { score: number; size?: "sm" | "md" | "lg" }) {
  const sizeCls =
    size === "lg" ? "text-3xl" : size === "md" ? "text-xl" : "text-sm";
  const colorCls =
    score >= 4
      ? "text-green-500"
      : score >= 3
        ? "text-yellow-500"
        : "text-orange-500";
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${sizeCls}`}
      aria-label={`Rating: ${score.toFixed(1)} out of 5 stars`}
      role="img"
    >
      {([1, 2, 3, 4, 5] as const).map((n) => (
        <span
          key={n}
          className={score >= n ? colorCls : "text-muted-foreground/30"}
        >
          {score >= n ? "★" : score > n - 1 ? "⯨" : "☆"}
        </span>
      ))}
    </span>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  value,
  label,
  colorClass = "",
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  colorClass?: string;
}) {
  return (
    <Card className={`border-border ${colorClass}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-display font-bold text-foreground mt-1">
              {value}
            </p>
          </div>
          <div className="mt-0.5 text-muted-foreground">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Issue History Table ──────────────────────────────────────────────────────

function IssueHistoryRowDetail({ ticketId }: { ticketId: bigint }) {
  const { data: ticket, isLoading } = useIssueTicket(ticketId);
  if (isLoading) {
    return (
      <TableRow>
        <TableCell colSpan={8} className="bg-muted/10 px-4 py-3">
          <Skeleton className="h-4 w-2/3" />
        </TableCell>
      </TableRow>
    );
  }
  if (!ticket || (!ticket.workDescription && !ticket.correctiveAction)) {
    return null;
  }
  return (
    <TableRow className="bg-muted/10 border-border">
      <TableCell colSpan={8} className="px-4 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ticket.workDescription && (
            <div className="rounded-md border border-border bg-background px-3 py-2.5">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                What I Did
              </p>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {ticket.workDescription}
              </p>
            </div>
          )}
          {ticket.correctiveAction && (
            <div className="rounded-md border border-border bg-background px-3 py-2.5">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                Corrective Action Taken
              </p>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {ticket.correctiveAction}
              </p>
            </div>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

function IssueHistoryRow({ entry }: { entry: TechnicianIssueEntry }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <TableRow
        className="border-border hover:bg-muted/30 cursor-pointer"
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => e.key === "Enter" && setExpanded((v) => !v)}
        tabIndex={0}
        data-ocid={`admin-tech-issue-${entry.ticketId}`}
      >
        <TableCell className="font-mono text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}#
            {entry.ticketId.toString()}
          </span>
        </TableCell>
        <TableCell>
          <Badge
            variant="outline"
            className={`text-xs ${flagColors[entry.flag] ?? flagColors[IssueFlag.Other]}`}
          >
            {entry.flag}
          </Badge>
        </TableCell>
        <TableCell className="max-w-[140px]">
          <p className="text-sm truncate" title={entry.description}>
            {entry.description}
          </p>
        </TableCell>
        <TableCell className="text-sm hidden sm:table-cell">
          {entry.vehicleModel}
        </TableCell>
        <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
          {formatDate(entry.closedAt)}
        </TableCell>
        <TableCell className="text-right text-sm font-medium hidden sm:table-cell">
          <span
            className={
              entry.daysToClose > 7 ? "text-orange-600" : "text-foreground"
            }
          >
            {entry.daysToClose.toFixed(1)}d
          </span>
        </TableCell>
        <TableCell className="text-right text-sm font-medium hidden md:table-cell">
          {entry.cost != null ? `₹${entry.cost.toFixed(2)}` : "—"}
        </TableCell>
        <TableCell className="hidden lg:table-cell">
          {entry.partNumbers.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {entry.partNumbers.slice(0, 2).map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center rounded border border-border bg-muted/40 px-1.5 py-0.5 text-xs font-mono"
                >
                  {p}
                </span>
              ))}
              {entry.partNumbers.length > 2 && (
                <span className="text-xs text-muted-foreground">
                  +{entry.partNumbers.length - 2}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </TableCell>
      </TableRow>
      {expanded && <IssueHistoryRowDetail ticketId={entry.ticketId} />}
    </>
  );
}

function IssueHistoryTable({
  issueList,
}: { issueList: TechnicianIssueEntry[] }) {
  if (issueList.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-center"
        data-ocid="admin-tech-no-history"
      >
        <Wrench size={32} className="text-muted-foreground mb-3 opacity-50" />
        <p className="font-medium text-foreground">No closed issues yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          Issues closed by this technician will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-xs text-muted-foreground">
              Issue ID
            </TableHead>
            <TableHead className="text-xs text-muted-foreground">
              Flag
            </TableHead>
            <TableHead className="text-xs text-muted-foreground">
              Description
            </TableHead>
            <TableHead className="text-xs text-muted-foreground hidden sm:table-cell">
              Vehicle
            </TableHead>
            <TableHead className="text-xs text-muted-foreground hidden md:table-cell">
              Closed Date
            </TableHead>
            <TableHead className="text-xs text-muted-foreground text-right hidden sm:table-cell">
              Days
            </TableHead>
            <TableHead className="text-xs text-muted-foreground text-right hidden md:table-cell">
              Cost
            </TableHead>
            <TableHead className="text-xs text-muted-foreground hidden lg:table-cell">
              Part Numbers
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {issueList.map((entry) => (
            <IssueHistoryRow key={entry.ticketId.toString()} entry={entry} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// ─── AdminTechnicianProfile Page ──────────────────────────────────────────────

export default function AdminTechnicianProfile() {
  const params = useParams({ strict: false }) as { username?: string };
  const technicianId = params.username ?? "";

  const { data, isLoading } = useTechnicianProfile(technicianId);
  const setRating = useSetTechnicianRating();
  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");

  const handleSaveRating = async () => {
    if (!selectedRating) {
      toast.error("Please select a star rating.");
      return;
    }
    try {
      await setRating.mutateAsync({ technicianId, rating: selectedRating });
      toast.success("Technician rating updated.");
      setSelectedRating(0);
      setRatingComment("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update rating.",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/admin/users">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              aria-label="Back to Users"
            >
              <ArrowLeft size={16} />
            </Button>
          </Link>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Technician Profile
          </h1>
        </div>
        <Card className="bg-card border-border">
          <CardContent
            className="py-16 text-center"
            data-ocid="tech-profile-not-found"
          >
            <Wrench
              size={36}
              className="mx-auto text-muted-foreground mb-3 opacity-50"
            />
            <p className="font-medium text-foreground">Technician not found</p>
            <p className="text-sm text-muted-foreground mt-1">
              No profile data found for{" "}
              <span className="font-mono">@{technicianId}</span>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { rating, issueList } = data;

  // AI score is 0-1 normalized, convert to 0-5 scale
  const aiScoreOutOf5 = rating.aiScore * 5;
  const adminRating = rating.adminRating ? Number(rating.adminRating) : null;
  const displayScore = adminRating ?? aiScoreOutOf5;

  const totalCost = issueList.reduce((sum, e) => sum + (e.cost ?? 0), 0);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/admin/users">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            aria-label="Back to Users"
          >
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Technician Profile
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Performance overview for{" "}
            <span className="font-medium text-foreground">@{technicianId}</span>
          </p>
        </div>
      </div>

      {/* Identity card */}
      <Card className="bg-card border-border">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orange-50 border border-orange-200 text-xl font-bold font-display text-orange-700">
                {technicianId.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-lg font-display font-bold text-foreground">
                  {rating.username ?? technicianId}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                    Technician
                  </span>
                  <span className="text-xs text-muted-foreground">
                    @{technicianId}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StarDisplay score={displayScore} size="md" />
              <span className="text-sm font-semibold text-foreground">
                {displayScore.toFixed(1)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={<CheckCircle2 size={22} className="text-green-500" />}
          value={Number(rating.totalIssuesClosed).toString()}
          label="Total Issues Closed"
          colorClass="bg-card"
        />
        <StatCard
          icon={<Clock size={22} className="text-yellow-500" />}
          value={`${rating.avgDaysToClose.toFixed(1)}d`}
          label="Avg Closure Time"
          colorClass="bg-card"
        />
        <StatCard
          icon={<DollarSign size={22} className="text-primary" />}
          value={totalCost > 0 ? `₹${totalCost.toLocaleString("en-IN")}` : "—"}
          label="Total Cost Handled"
          colorClass="bg-card"
        />
      </div>

      {/* Rating section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* AI Score */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <Award size={18} className="text-primary" />
              AI Performance Score
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4">
              <div
                className={`inline-flex flex-col items-center rounded-xl border px-5 py-3 ${scoreColorClass(aiScoreOutOf5)}`}
              >
                <span className="text-3xl font-display font-bold">
                  {aiScoreOutOf5.toFixed(1)}
                </span>
                <span className="text-xs font-medium mt-0.5">
                  {scoreLabel(aiScoreOutOf5)}
                </span>
              </div>
              <div>
                <StarDisplay score={aiScoreOutOf5} size="lg" />
                <p className="text-xs text-muted-foreground mt-1">
                  Based on issues closed, speed & quality
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <CheckCircle2 size={11} /> Issues Closed
                </p>
                <p className="text-sm font-display font-semibold mt-0.5">
                  {Number(rating.totalIssuesClosed)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock size={11} /> Avg Days
                </p>
                <p className="text-sm font-display font-semibold mt-0.5">
                  {rating.avgDaysToClose.toFixed(1)}
                </p>
              </div>
            </div>
            {adminRating != null && (
              <div className="flex items-center gap-2 pt-1">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/20 text-xs"
                >
                  Admin rated: {adminRating}/5
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Rating */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <Star size={18} className="text-yellow-500" />
              Admin Rating
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {adminRating != null && (
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`inline-flex flex-col items-center rounded-xl border px-4 py-2.5 ${scoreColorClass(adminRating)}`}
                >
                  <span className="text-2xl font-display font-bold">
                    {adminRating}
                  </span>
                  <span className="text-xs font-medium">/ 5</span>
                </div>
                <StarDisplay score={adminRating} size="md" />
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                {adminRating != null ? "Update Rating" : "Set Rating"}
              </Label>
              <StarSelector
                value={selectedRating}
                onChange={setSelectedRating}
              />
              {selectedRating > 0 && (
                <p className="text-xs text-muted-foreground">
                  {selectedRating}/5 — {scoreLabel(selectedRating)}
                </p>
              )}
            </div>
            <Textarea
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Optional note about performance…"
              rows={2}
              className="bg-background border-input resize-none text-sm"
              data-ocid="tech-rating-comment"
            />
            <Button
              size="sm"
              onClick={handleSaveRating}
              disabled={!selectedRating || setRating.isPending}
              className="w-full gap-1.5"
              data-ocid="save-tech-rating-btn"
            >
              {setRating.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Star size={13} />
                  Save Rating
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Issue Closure History */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <Package size={18} className="text-primary" />
              Issue Closure History
              <span className="text-xs text-muted-foreground font-normal">
                (click row for details)
              </span>
            </span>
            {issueList.length > 0 && (
              <Badge variant="outline" className="text-xs font-medium">
                <Calendar size={11} className="mr-1" />
                {issueList.length} records
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <IssueHistoryTable issueList={issueList} />
        </CardContent>
      </Card>
    </div>
  );
}
