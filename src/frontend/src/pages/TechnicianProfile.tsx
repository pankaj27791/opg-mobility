import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  Star,
  User,
  Wrench,
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useIssueTicket, useTechnicianProfile } from "../hooks/useBackend";
import { IssueFlag } from "../types";
import type { TechnicianIssueEntry } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const FLAG_COLORS: Record<IssueFlag, string> = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Software]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border",
};

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function scoreColorClass(score: number): string {
  if (score >= 4) return "text-green-600";
  if (score >= 3) return "text-yellow-600";
  return "text-red-600";
}

function scoreBgClass(score: number): string {
  if (score >= 4) return "border-green-200 bg-green-50";
  if (score >= 3) return "border-yellow-200 bg-yellow-50";
  return "border-red-200 bg-red-50";
}

function scoreLabel(score: number): string {
  if (score >= 4.5) return "Excellent";
  if (score >= 4) return "Very Good";
  if (score >= 3) return "Good";
  if (score >= 2) return "Needs Improvement";
  return "Poor";
}

// ─── Star Rating Display ──────────────────────────────────────────────────────

function StarDisplay({ score }: { score: number }) {
  const colorCls = scoreColorClass(score);
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xl ${colorCls}`}
      aria-label={`Rating: ${score.toFixed(1)} out of 5`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={18}
          className={
            s <= Math.round(score)
              ? `fill-current ${colorCls}`
              : "text-muted-foreground/30"
          }
        />
      ))}
    </span>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4 flex items-center gap-3">
        <div className="shrink-0 text-primary">{icon}</div>
        <div className="min-w-0">
          <p className="text-2xl font-display font-bold text-foreground">
            {value}
          </p>
          <p className="text-xs text-muted-foreground truncate">{label}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Closure History Row ──────────────────────────────────────────────────────

function ClosureRowDetail({ ticketId }: { ticketId: bigint }) {
  const { data: ticket, isLoading } = useIssueTicket(ticketId);
  if (isLoading) {
    return (
      <tr>
        <td colSpan={9} className="px-4 py-3 bg-muted/10">
          <Skeleton className="h-4 w-2/3" />
        </td>
      </tr>
    );
  }
  if (!ticket || (!ticket.workDescription && !ticket.correctiveAction)) {
    return null;
  }
  return (
    <tr className="border-b border-border bg-muted/10">
      <td colSpan={9} className="px-4 py-3">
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
      </td>
    </tr>
  );
}

function ClosureRow({ entry }: { entry: TechnicianIssueEntry }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <tr
        className="border-b border-border last:border-0 transition-colors align-middle hover:bg-muted/20 cursor-pointer"
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => e.key === "Enter" && setExpanded((v) => !v)}
        tabIndex={0}
        data-ocid={`tech-issue-entry-${entry.ticketId}`}
      >
        <td className="px-4 py-3 text-xs font-mono text-muted-foreground whitespace-nowrap">
          <span className="inline-flex items-center gap-1">
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}#
            {entry.ticketId.toString()}
          </span>
        </td>
        <td className="px-4 py-3">
          <Badge
            variant="outline"
            className={
              FLAG_COLORS[entry.flag] ?? "bg-muted text-muted-foreground"
            }
          >
            {String(entry.flag)}
          </Badge>
        </td>
        <td className="px-4 py-3 text-sm text-foreground max-w-[180px]">
          <p className="truncate" title={entry.description}>
            {entry.description}
          </p>
        </td>
        <td className="px-4 py-3 text-sm text-foreground whitespace-nowrap">
          {entry.vehicleModel}
        </td>
        <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
          {entry.route}
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
          {formatDate(entry.closedAt)}
        </td>
        <td className="px-4 py-3 text-sm font-medium text-foreground text-right whitespace-nowrap">
          {entry.daysToClose.toFixed(1)}d
        </td>
        <td className="px-4 py-3 text-sm font-medium text-foreground text-right whitespace-nowrap">
          {entry.cost != null ? `₹${entry.cost.toFixed(2)}` : "—"}
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground">
          {entry.partNumbers.length > 0 ? (
            <span className="inline-flex flex-wrap gap-1">
              {entry.partNumbers.map((p) => (
                <Badge
                  key={p}
                  variant="secondary"
                  className="text-xs font-mono"
                >
                  {p}
                </Badge>
              ))}
            </span>
          ) : (
            "—"
          )}
        </td>
      </tr>
      {expanded && <ClosureRowDetail ticketId={entry.ticketId} />}
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TechnicianProfile() {
  const { profile } = useAuth();
  const technicianId = profile?.username ?? profile?.name ?? "";

  const { data, isLoading } = useTechnicianProfile(technicianId);

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 sm:p-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <Skeleton key={k} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const rating = data?.rating;
  const issueList = data?.issueList ?? [];

  // aiScore is already on a 1–5 scale from the backend
  const aiScore = rating ? rating.aiScore : 0;
  const adminRating = rating?.adminRating ? Number(rating.adminRating) : null;
  const displayScore = adminRating != null ? adminRating : aiScore;

  const totalClosed = rating ? Number(rating.totalIssuesClosed) : 0;
  const avgDays = rating ? rating.avgDaysToClose : 0;
  const totalCost = issueList.reduce((sum, e) => sum + (e.cost ?? 0), 0);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 border border-primary/20 text-xl font-bold font-display text-primary">
          {profile?.name?.charAt(0).toUpperCase() ?? "T"}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {profile?.name ?? "Technician"}
          </h1>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 text-xs"
            >
              <Wrench size={10} className="mr-1" /> Technician
            </Badge>
            <span className="text-xs text-muted-foreground">
              @{technicianId}
            </span>
            {profile?.createdAt && (
              <span className="text-xs text-muted-foreground">
                Member since{" "}
                {new Date(
                  Number(profile.createdAt) / 1_000_000,
                ).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard
          icon={<CheckCircle2 size={20} />}
          label="Total Closed"
          value={totalClosed.toString()}
        />
        <StatCard
          icon={<Clock size={20} />}
          label="Avg Closure Time"
          value={totalClosed > 0 ? `${avgDays.toFixed(1)}d` : "—"}
          sub="days per issue"
        />
        <StatCard
          icon={<DollarSign size={20} />}
          label="Total Cost Handled"
          value={totalCost > 0 ? `₹${totalCost.toLocaleString("en-IN")}` : "—"}
          sub="across all issues"
        />
      </div>

      {/* Rating Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* AI Score Card */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 font-display">
              <Award size={18} className="text-primary" />
              Performance Rating
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {rating ? (
              <>
                <div className="flex items-center gap-4">
                  <div
                    className={`inline-flex flex-col items-center rounded-xl border px-5 py-3 ${scoreBgClass(displayScore)}`}
                  >
                    <span
                      className={`text-3xl font-display font-bold ${scoreColorClass(displayScore)}`}
                    >
                      {displayScore.toFixed(1)}
                    </span>
                    <span
                      className={`text-xs font-medium mt-0.5 ${scoreColorClass(displayScore)}`}
                    >
                      {scoreLabel(displayScore)}
                    </span>
                  </div>
                  <div>
                    <StarDisplay score={displayScore} />
                    <p className="text-xs text-muted-foreground mt-1">
                      out of 5.0
                    </p>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                      <CheckCircle2 size={13} />
                      <span className="text-xs">Issues Closed</span>
                    </div>
                    <p className="text-sm font-display font-semibold text-foreground">
                      {totalClosed}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                      <Clock size={13} />
                      <span className="text-xs">Avg Days to Close</span>
                    </div>
                    <p className="text-sm font-display font-semibold text-foreground">
                      {avgDays.toFixed(1)}d
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  AI Score: {aiScore.toFixed(2)} / 5.0
                </p>
              </>
            ) : (
              <div className="rounded-lg border border-dashed border-border py-8 text-center">
                <Award
                  size={28}
                  className="mx-auto text-muted-foreground mb-2"
                />
                <p className="text-sm font-medium text-foreground">
                  No rating yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Close more issues to build your performance rating
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Rating Card */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 font-display">
              <User size={18} className="text-primary" />
              Admin Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            {adminRating != null ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`inline-flex flex-col items-center rounded-xl border px-4 py-2.5 ${scoreBgClass(adminRating)}`}
                  >
                    <span
                      className={`text-2xl font-display font-bold ${scoreColorClass(adminRating)}`}
                    >
                      {adminRating}
                    </span>
                    <span
                      className={`text-xs font-medium ${scoreColorClass(adminRating)}`}
                    >
                      / 5
                    </span>
                  </div>
                  <StarDisplay score={adminRating} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Manually set by Admin — overrides AI score for display.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border py-8 text-center">
                <Star
                  size={24}
                  className="mx-auto text-muted-foreground mb-2"
                />
                <p className="text-sm text-foreground font-medium">
                  No admin rating yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your supervisor will rate your performance
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Closure History Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 font-display">
            <Calendar size={16} className="text-primary" />
            Closure History
            <span className="text-xs text-muted-foreground font-normal ml-1">
              (click a row to see work details)
            </span>
            {issueList.length > 0 && (
              <Badge
                variant="secondary"
                className="ml-auto text-xs font-normal"
              >
                {issueList.length} records
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {issueList.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="tech-profile-no-history"
            >
              <Wrench size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">No closed issues yet</p>
              <p className="text-xs mt-1">
                Your completed work will appear here once admin approves
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {[
                      "Issue ID",
                      "Flag",
                      "Description",
                      "Vehicle",
                      "Route",
                      "Closed Date",
                      "Days",
                      "Cost",
                      "Part Numbers",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {issueList.map((entry) => (
                    <ClosureRow key={entry.ticketId.toString()} entry={entry} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
