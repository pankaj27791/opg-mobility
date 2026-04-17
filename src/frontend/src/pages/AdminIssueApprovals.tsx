import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  Image,
  Loader2,
  Package,
  RefreshCw,
  Wrench,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { IssueTicket } from "../backend";
import { IssueFlag } from "../backend";
import { PhotoGallery } from "../components/PhotoGallery";
import { useAuth } from "../hooks/useAuth";
import {
  useAdminApproveIssue,
  useAdminForceReconcile,
  useAdminPendingApprovals,
  useAdminRejectIssue,
} from "../hooks/useBackend";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function daysOpen(createdAt: bigint): number {
  const ms = Date.now() - Number(createdAt) / 1_000_000;
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

const flagColors: Record<IssueFlag, string> = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Software]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border",
};

function FlagBadge({ flag }: { flag: IssueFlag }) {
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium ${flagColors[flag] ?? flagColors[IssueFlag.Other]}`}
    >
      {flag}
    </Badge>
  );
}

// ─── Force Reconcile Button ───────────────────────────────────────────────────

function ForceReconcileButton({ adminUsername }: { adminUsername: string }) {
  const reconcile = useAdminForceReconcile();

  const handleReconcile = async () => {
    try {
      const count = await reconcile.mutateAsync(adminUsername);
      const n = Number(count);
      if (n === 0) {
        toast.success("Reconcile complete — no missing tickets found.");
      } else {
        toast.success(
          `Reconcile complete — ${n} old issue ticket${n === 1 ? "" : "s"} backfilled into the queue.`,
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Force reconcile failed.",
      );
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleReconcile}
      disabled={reconcile.isPending}
      className="gap-1.5 text-xs text-muted-foreground border-dashed"
      title="Backfill issue tickets for any test records that were submitted before the ticket system was set up"
      data-ocid="admin-force-reconcile-btn"
    >
      {reconcile.isPending ? (
        <Loader2 size={13} className="animate-spin" />
      ) : (
        <RefreshCw size={13} />
      )}
      {reconcile.isPending ? "Running…" : "Force Reconcile"}
    </Button>
  );
}

// ─── Reject Modal ─────────────────────────────────────────────────────────────

function RejectModal({
  ticket,
  adminUsername,
  onClose,
}: {
  ticket: IssueTicket;
  adminUsername: string;
  onClose: () => void;
}) {
  const rejectIssue = useAdminRejectIssue();
  const [reason, setReason] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Rejection reason is required.");
      return;
    }
    try {
      await rejectIssue.mutateAsync({
        id: ticket.id,
        adminUsername,
        reason: reason.trim(),
      });
      toast.success("Issue closure rejected.");
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to reject issue.",
      );
    }
  };

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-md bg-background border-border"
        data-ocid="reject-issue-modal"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive font-display">
            <XCircle size={18} />
            Reject Closure — Ticket #{ticket.id.toString()}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {ticket.vehicleModel}
          </span>{" "}
          · {ticket.description}
        </p>
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this closure is being rejected…"
            rows={4}
            required
            className="bg-background border-input resize-none"
            data-ocid="reject-reason-input"
          />
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="reject-cancel-btn"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={rejectIssue.isPending || !reason.trim()}
              data-ocid="reject-confirm-btn"
            >
              {rejectIssue.isPending ? (
                <>
                  <Loader2 size={14} className="mr-1.5 animate-spin" />
                  Rejecting…
                </>
              ) : (
                "Reject"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Review Modal ─────────────────────────────────────────────────────────────

function ReviewModal({
  ticket,
  adminUsername,
  onClose,
}: {
  ticket: IssueTicket;
  adminUsername: string;
  onClose: () => void;
}) {
  const approveIssue = useAdminApproveIssue();
  const [showReject, setShowReject] = useState(false);

  const handleApprove = async () => {
    try {
      await approveIssue.mutateAsync({ id: ticket.id, adminUsername });
      toast.success("Issue approved and closed successfully.");
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to approve issue.",
      );
    }
  };

  if (showReject) {
    return (
      <RejectModal
        ticket={ticket}
        adminUsername={adminUsername}
        onClose={() => {
          setShowReject(false);
          onClose();
        }}
      />
    );
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-2xl bg-background border-border overflow-y-auto max-h-[90vh]"
        data-ocid={`review-modal-${ticket.id}`}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Wrench size={18} className="text-primary" />
            Review Closure — Ticket #{ticket.id.toString()}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Issue context */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Issue Context
            </p>
            <div className="flex items-start gap-2 flex-wrap">
              <FlagBadge flag={ticket.flag} />
              <Badge
                variant="outline"
                className="bg-orange-100 text-orange-700 border-orange-200 text-xs"
              >
                {ticket.status}
              </Badge>
            </div>
            <p className="text-sm font-medium text-foreground">
              {ticket.description}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1 text-sm">
              <div>
                <span className="text-muted-foreground text-xs">Vehicle</span>
                <p className="font-medium">{ticket.vehicleModel}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Route</span>
                <p className="font-medium">{ticket.route}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Rider</span>
                <p className="font-medium">{ticket.riderId}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Reported</span>
                <p className="font-medium">{formatDate(ticket.createdAt)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Days Open</span>
                <p className="font-medium">{daysOpen(ticket.createdAt)} days</p>
              </div>
            </div>
          </div>

          {/* Technician work details */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Technician Closure Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <Wrench
                  size={14}
                  className="mt-0.5 text-muted-foreground shrink-0"
                />
                <div>
                  <p className="text-xs text-muted-foreground">Technician</p>
                  <p className="text-sm font-medium">
                    {ticket.assignedTechnicianId ?? "—"}
                  </p>
                </div>
              </div>
              {ticket.cost != null && (
                <div className="flex items-start gap-2">
                  <DollarSign
                    size={14}
                    className="mt-0.5 text-muted-foreground shrink-0"
                  />
                  <div>
                    <p className="text-xs text-muted-foreground">Total Cost</p>
                    <p className="text-sm font-medium text-foreground">
                      ₹{ticket.cost.toFixed(2)}
                    </p>
                  </div>
                </div>
              )}
              {ticket.submittedAt != null && (
                <div className="flex items-start gap-2">
                  <Clock
                    size={14}
                    className="mt-0.5 text-muted-foreground shrink-0"
                  />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Submitted At
                    </p>
                    <p className="text-sm font-medium">
                      {formatDate(ticket.submittedAt)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {ticket.partNumbers.length > 0 && (
              <div className="flex items-start gap-2 pt-1">
                <Package
                  size={14}
                  className="mt-0.5 text-muted-foreground shrink-0"
                />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Part Numbers
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ticket.partNumbers.map((p) => (
                      <span
                        key={p}
                        className="inline-flex items-center rounded-md border border-border bg-muted/40 px-2 py-0.5 text-xs font-mono"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* What I Did */}
            {ticket.workDescription && (
              <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  What I Did
                </p>
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                  {ticket.workDescription}
                </p>
              </div>
            )}

            {/* Corrective Action */}
            {ticket.correctiveAction && (
              <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  Corrective Action Taken
                </p>
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                  {ticket.correctiveAction}
                </p>
              </div>
            )}
          </div>

          {/* Proof photos */}
          {ticket.workProofUrls.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <Image size={13} />
                Work Proof Photos ({ticket.workProofUrls.length})
              </p>
              <PhotoGallery urls={ticket.workProofUrls} maxVisible={6} />
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            className="flex-1 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/5"
            onClick={() => setShowReject(true)}
            data-ocid={`review-reject-${ticket.id}`}
          >
            <XCircle size={15} />
            Reject
          </Button>
          <Button
            type="button"
            className="flex-1 gap-1.5 bg-green-600 hover:bg-green-700 text-white"
            onClick={handleApprove}
            disabled={approveIssue.isPending}
            data-ocid={`review-approve-${ticket.id}`}
          >
            {approveIssue.isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Approving…
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                Approve & Close
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── AdminIssueApprovals Page ─────────────────────────────────────────────────

export default function AdminIssueApprovals() {
  const { profile } = useAuth();
  const adminUsername = profile?.username ?? profile?.name ?? "";

  // Use username-based pending approvals so all items are visible regardless of
  // the anonymous principal used for username/password accounts.
  const { data: pendingTickets = [], isLoading } = useAdminPendingApprovals(
    adminUsername || undefined,
  );
  const [reviewTicket, setReviewTicket] = useState<IssueTicket | null>(null);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Issue Approvals
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review technician closure submissions and approve or reject them.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Force Reconcile — backfills tickets for old test records */}
          {adminUsername && (
            <ForceReconcileButton adminUsername={adminUsername} />
          )}
          {!isLoading && pendingTickets.length > 0 && (
            <Badge
              variant="outline"
              className="bg-orange-100 text-orange-700 border-orange-200 text-sm px-3 py-1 shrink-0"
              data-ocid="pending-count-badge"
            >
              <Clock size={13} className="mr-1.5" />
              {pendingTickets.length} Pending
            </Badge>
          )}
        </div>
      </div>

      {/* Table card */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base flex items-center gap-2">
            <Wrench size={18} className="text-primary" />
            Pending Approvals
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : pendingTickets.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 text-center"
              data-ocid="approvals-empty"
            >
              <CheckCircle2 size={36} className="text-green-500 mb-3" />
              <p className="font-medium text-foreground">All caught up!</p>
              <p className="text-sm text-muted-foreground mt-1">
                No issue closures pending your approval right now.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs text-muted-foreground">
                      Ticket ID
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
                      Rider
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground hidden lg:table-cell">
                      Technician
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground text-right hidden md:table-cell">
                      Cost
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground hidden lg:table-cell">
                      Parts
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground text-right hidden sm:table-cell">
                      Days Open
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingTickets.map((ticket) => (
                    <TableRow
                      key={ticket.id.toString()}
                      className="border-border hover:bg-muted/30 cursor-pointer"
                      data-ocid={`approval-row-${ticket.id}`}
                    >
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        #{ticket.id.toString()}
                      </TableCell>
                      <TableCell>
                        <FlagBadge flag={ticket.flag} />
                      </TableCell>
                      <TableCell className="max-w-[160px]">
                        <p
                          className="text-sm truncate"
                          title={ticket.description}
                        >
                          {ticket.description}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm hidden sm:table-cell">
                        {ticket.vehicleModel}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
                        {ticket.riderId}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground hidden lg:table-cell">
                        {ticket.assignedTechnicianId ?? "—"}
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium hidden md:table-cell">
                        {ticket.cost != null
                          ? `₹${ticket.cost.toFixed(2)}`
                          : "—"}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="text-xs text-muted-foreground">
                          {ticket.partNumbers.length > 0
                            ? ticket.partNumbers.slice(0, 2).join(", ") +
                              (ticket.partNumbers.length > 2
                                ? ` +${ticket.partNumbers.length - 2}`
                                : "")
                            : "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right hidden sm:table-cell">
                        <span
                          className={`text-xs font-medium ${
                            daysOpen(ticket.createdAt) > 7
                              ? "text-red-600"
                              : daysOpen(ticket.createdAt) > 3
                                ? "text-yellow-600"
                                : "text-muted-foreground"
                          }`}
                        >
                          {daysOpen(ticket.createdAt)}d
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1.5 text-xs"
                          onClick={() => setReviewTicket(ticket)}
                          data-ocid={`review-btn-${ticket.id}`}
                        >
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick info bar */}
      {!isLoading && pendingTickets.length > 0 && (
        <div className="flex gap-3 rounded-xl border border-border bg-muted/20 px-4 py-3">
          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0 text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Click <strong>Review</strong> on any row to see full issue details,
            proof photos, cost breakdown, and part numbers before approving or
            rejecting. Use <strong>Force Reconcile</strong> to backfill tickets
            for older test records that were reported before the ticket system
            was set up.
          </p>
        </div>
      )}

      {/* Review detail modal */}
      {reviewTicket && (
        <ReviewModal
          ticket={reviewTicket}
          adminUsername={adminUsername}
          onClose={() => setReviewTicket(null)}
        />
      )}
    </div>
  );
}
