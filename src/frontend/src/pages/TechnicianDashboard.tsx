import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useRouter } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Clock, Wrench } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import {
  useClaimIssue,
  useMyIssues,
  useOpenIssuesByUsername,
} from "../hooks/useBackend";
import { IssueFlag, IssueStatus } from "../types";

const FLAG_COLORS: Record<IssueFlag, string> = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Software]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border",
};

function FlagBadge({ flag }: { flag: IssueFlag }) {
  return (
    <Badge
      variant="outline"
      className={FLAG_COLORS[flag] ?? "bg-muted text-muted-foreground"}
    >
      {String(flag)}
    </Badge>
  );
}

function OpenIssueRow({
  issue,
  technicianId,
}: {
  issue: {
    id: bigint;
    flag: IssueFlag;
    description: string;
    vehicleModel: string;
    route: string;
    riderId: string;
    createdAt: bigint;
  };
  technicianId: string;
}) {
  const claimMut = useClaimIssue();
  const router = useRouter();

  const handleClaim = async () => {
    try {
      await claimMut.mutateAsync({ id: issue.id, technicianId });
      toast.success("Issue claimed — head to My Issues to get started.");
      void router.navigate({ to: "/technician/issues" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to claim issue.",
      );
    }
  };

  const reportedDate = new Date(
    Number(issue.createdAt) / 1_000_000,
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <tr
      className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
      data-ocid={`open-issue-row-${issue.id}`}
    >
      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
        #{issue.id.toString()}
      </td>
      <td className="px-4 py-3">
        <FlagBadge flag={issue.flag} />
      </td>
      <td className="px-4 py-3 text-sm text-foreground max-w-[200px]">
        <p className="truncate" title={issue.description}>
          {issue.description}
        </p>
      </td>
      <td className="px-4 py-3 text-sm text-foreground">
        {issue.vehicleModel}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">{issue.route}</td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {issue.riderId}
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
        {reportedDate}
      </td>
      <td className="px-4 py-3">
        <Button
          size="sm"
          onClick={handleClaim}
          disabled={claimMut.isPending}
          data-ocid={`claim-issue-btn-${issue.id}`}
        >
          <Wrench size={13} className="mr-1.5" />
          {claimMut.isPending ? "Claiming…" : "Claim"}
        </Button>
      </td>
    </tr>
  );
}

export default function TechnicianDashboard() {
  const { profile } = useAuth();
  const technicianId = profile?.username ?? profile?.name ?? "";

  // Use username-based endpoint so ALL open issues are visible regardless of
  // the anonymous principal used for username/password accounts.
  const { data: openIssues = [], isLoading: loadingOpen } =
    useOpenIssuesByUsername(technicianId);
  const { data: myIssues = [], isLoading: loadingMine } =
    useMyIssues(technicianId);

  const inProgress = myIssues.filter(
    (i) => i.status === IssueStatus.InProgress,
  );
  const pendingApproval = myIssues.filter(
    (i) => i.status === IssueStatus.PendingApproval,
  );
  const closed = myIssues.filter((i) => i.status === IssueStatus.Closed);

  const stats = [
    {
      label: "Open in Queue",
      value: loadingOpen ? "—" : openIssues.length,
      icon: <AlertTriangle size={20} className="text-blue-600" />,
      bg: "bg-blue-50 border-blue-100",
      link: "/technician/issues",
    },
    {
      label: "My In-Progress",
      value: loadingMine ? "—" : inProgress.length,
      icon: <Wrench size={20} className="text-yellow-600" />,
      bg: "bg-yellow-50 border-yellow-100",
      link: "/technician/issues",
    },
    {
      label: "Pending Approval",
      value: loadingMine ? "—" : pendingApproval.length,
      icon: <Clock size={20} className="text-orange-600" />,
      bg: "bg-orange-50 border-orange-100",
      link: "/technician/issues",
    },
    {
      label: "Issues Closed",
      value: loadingMine ? "—" : closed.length,
      icon: <CheckCircle2 size={20} className="text-green-600" />,
      bg: "bg-green-50 border-green-100",
      link: "/technician/profile",
    },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Technician Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, {profile?.name ?? "Technician"}. Here's your issue
          overview.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.link}
            data-ocid={`stat-card-${s.label.replace(/\s+/g, "-").toLowerCase()}`}
          >
            <Card
              className={`border ${s.bg} hover:shadow-md transition-smooth cursor-pointer`}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="shrink-0">{s.icon}</div>
                <div className="min-w-0">
                  <p className="text-2xl font-display font-bold text-foreground">
                    {s.value}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {s.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Open Issues Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <AlertTriangle size={16} className="text-blue-500" />
              Open Issue Queue
            </CardTitle>
            <Link to="/technician/issues">
              <Button
                variant="outline"
                size="sm"
                data-ocid="technician-view-all-open"
              >
                View All Issues
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loadingOpen ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-12 w-full rounded-md" />
              ))}
            </div>
          ) : openIssues.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="technician-queue-empty"
            >
              <CheckCircle2 size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">
                No open issues — queue is clear!
              </p>
              <p className="text-xs mt-1 text-muted-foreground">
                If issues were reported before the system was set up, ask Admin
                to run Force Reconcile.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      ID
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Flag
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Description
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Vehicle
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Route
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Rider
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Reported
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...openIssues]
                    .sort((a, b) => Number(a.createdAt) - Number(b.createdAt))
                    .slice(0, 15)
                    .map((issue) => (
                      <OpenIssueRow
                        key={issue.id.toString()}
                        issue={issue}
                        technicianId={technicianId}
                      />
                    ))}
                </tbody>
              </table>
              {openIssues.length > 15 && (
                <div className="px-4 py-3 border-t border-border text-center">
                  <Link to="/technician/issues">
                    <Button
                      variant="ghost"
                      size="sm"
                      data-ocid="technician-see-more-open"
                    >
                      See all {openIssues.length} open issues →
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* My Active Issues */}
      {!loadingMine && inProgress.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Wrench size={16} className="text-yellow-500" />
              Currently In Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {inProgress.slice(0, 5).map((issue) => (
              <div
                key={issue.id.toString()}
                className="flex items-center justify-between rounded-md border border-border bg-muted/20 px-4 py-3 gap-3"
                data-ocid={`active-issue-row-${issue.id}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    #{issue.id.toString()} — {issue.vehicleModel}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {issue.description}
                  </p>
                </div>
                <Link to="/technician/issues">
                  <Button
                    variant="outline"
                    size="sm"
                    data-ocid={`goto-issue-${issue.id}`}
                  >
                    Submit Closure
                  </Button>
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
