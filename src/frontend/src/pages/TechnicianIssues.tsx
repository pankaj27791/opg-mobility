import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, CheckCircle2, Eye, Wrench, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { IssueTicket, IssueTicketSummary } from "../backend";
import { PhotoUploadField } from "../components/PhotoUploadField";
import { useAuth } from "../hooks/useAuth";
import {
  useClaimIssue,
  useIssueTicket,
  useMyIssues,
  useOpenIssuesByUsername,
  useSubmitIssueClosure,
} from "../hooks/useBackend";
import { usePhotoUpload } from "../hooks/usePhotoUpload";
import { IssueFlag, IssueStatus } from "../types";

// ─── Shared helpers ────────────────────────────────────────────────────────────

const STATUS_CFG: Record<IssueStatus, { label: string; className: string }> = {
  [IssueStatus.Open]: {
    label: "Open",
    className: "bg-blue-100 text-blue-700 border-blue-200",
  },
  [IssueStatus.InProgress]: {
    label: "In Progress",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  [IssueStatus.PendingApproval]: {
    label: "Pending Approval",
    className: "bg-orange-100 text-orange-700 border-orange-200",
  },
  [IssueStatus.Closed]: {
    label: "Closed",
    className: "bg-green-100 text-green-700 border-green-200",
  },
  [IssueStatus.Rejected]: {
    label: "Rejected",
    className: "bg-red-100 text-red-700 border-red-200",
  },
};

const FLAG_COLORS: Record<IssueFlag, string> = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Software]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border",
};

function StatusBadge({ status }: { status: IssueStatus }) {
  const cfg = STATUS_CFG[status] ?? {
    label: String(status),
    className: "bg-muted text-muted-foreground",
  };
  return (
    <Badge variant="outline" className={cfg.className}>
      {cfg.label}
    </Badge>
  );
}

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

function formatDate(ts: bigint | undefined) {
  if (!ts) return "—";
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── View Issue Dialog ─────────────────────────────────────────────────────────

function ViewIssueDialog({ id, onClose }: { id: bigint; onClose: () => void }) {
  const { data: ticket, isLoading } = useIssueTicket(id);

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-lg bg-background"
        data-ocid="view-issue-dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <Eye size={16} className="text-primary" />
            Issue Details
          </DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        ) : ticket ? (
          <ViewIssueContent ticket={ticket} />
        ) : (
          <p className="text-sm text-muted-foreground py-4">
            Could not load issue details.
          </p>
        )}
        <Button
          variant="outline"
          onClick={onClose}
          className="mt-2"
          data-ocid="view-issue-close-btn"
        >
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function ViewIssueContent({ ticket }: { ticket: IssueTicket }) {
  return (
    <div className="space-y-4 py-2">
      <div className="flex items-center gap-2 flex-wrap">
        <FlagBadge flag={ticket.flag} />
        <StatusBadge status={ticket.status} />
        <span className="text-xs text-muted-foreground font-mono">
          #{ticket.id.toString()}
        </span>
      </div>
      <p className="text-sm text-foreground leading-relaxed">
        {ticket.description}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Vehicle</p>
          <p className="text-sm font-medium">{ticket.vehicleModel}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Route</p>
          <p className="text-sm font-medium">{ticket.route}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Reported By</p>
          <p className="text-sm font-medium">{ticket.riderId}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Reported On</p>
          <p className="text-sm font-medium">{formatDate(ticket.createdAt)}</p>
        </div>
        {ticket.cost != null && (
          <div>
            <p className="text-xs text-muted-foreground">Cost</p>
            <p className="text-sm font-medium">₹{ticket.cost.toFixed(2)}</p>
          </div>
        )}
        {ticket.closedAt && (
          <div>
            <p className="text-xs text-muted-foreground">Closed On</p>
            <p className="text-sm font-medium">{formatDate(ticket.closedAt)}</p>
          </div>
        )}
      </div>
      {ticket.partNumbers.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-1">Part Numbers</p>
          <div className="flex flex-wrap gap-1.5">
            {ticket.partNumbers.map((p) => (
              <Badge key={p} variant="secondary" className="text-xs">
                {p}
              </Badge>
            ))}
          </div>
        </div>
      )}
      {ticket.workProofUrls.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2">
            Work Proof Photos ({ticket.workProofUrls.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {ticket.workProofUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                <img
                  src={url}
                  alt="Work proof"
                  className="w-16 h-16 object-cover rounded-md border border-border"
                />
              </a>
            ))}
          </div>
        </div>
      )}
      {ticket.rejectionReason && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5">
          <p className="text-xs text-red-600 font-medium">Rejection Reason</p>
          <p className="text-sm text-red-700 mt-0.5">
            {ticket.rejectionReason}
          </p>
        </div>
      )}
      {ticket.adminApprovedBy && (
        <p className="text-xs text-muted-foreground">
          Approved by {ticket.adminApprovedBy} on{" "}
          {formatDate(ticket.adminApprovedAt)}
        </p>
      )}
    </div>
  );
}

// ─── Close Issue Modal with photo upload ──────────────────────────────────────

function CloseIssueModal({
  issue,
  technicianId,
  onClose,
}: {
  issue: IssueTicketSummary;
  technicianId: string;
  onClose: () => void;
}) {
  const submitClosure = useSubmitIssueClosure();
  const {
    photos,
    uploading,
    uploadProgress,
    addPhotos,
    removePhoto,
    uploadAllPhotos,
    canAddMore,
  } = usePhotoUpload(8);
  const [cost, setCost] = useState("");
  const [partNumbers, setPartNumbers] = useState("");
  const [workDescription, setWorkDescription] = useState("");
  const [correctiveAction, setCorrectiveAction] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workDescription.trim()) {
      toast.error("Please describe what work you performed.");
      return;
    }
    if (!correctiveAction.trim()) {
      toast.error("Please describe the corrective action taken.");
      return;
    }
    try {
      const proofUrls = await uploadAllPhotos();
      await submitClosure.mutateAsync({
        id: issue.id,
        technicianId,
        proofUrls,
        cost: cost ? Number.parseFloat(cost) : 0,
        partNumbers: partNumbers.trim(),
        notes: "",
        workDescription: workDescription.trim(),
        correctiveAction: correctiveAction.trim(),
      });
      toast.success("Closure submitted for admin approval.");
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit closure.",
      );
    }
  };

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-lg bg-background"
        data-ocid="close-issue-modal"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <CheckCircle2 size={16} className="text-green-600" />
            Submit Issue Closure
          </DialogTitle>
        </DialogHeader>
        <div className="rounded-md border border-border bg-muted/30 px-3 py-2.5 mb-2">
          <p className="text-xs text-muted-foreground">Issue</p>
          <p className="text-sm font-medium text-foreground">
            #{issue.id.toString()} — {issue.vehicleModel}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {issue.description}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* What I Did — required */}
          <div className="space-y-1.5">
            <Label htmlFor="closure-work-desc">
              What I Did <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="closure-work-desc"
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              placeholder="Describe the work you performed..."
              rows={3}
              required
              className="bg-background border-input resize-none"
              data-ocid="closure-work-desc-input"
            />
          </div>

          {/* Corrective Action — required */}
          <div className="space-y-1.5">
            <Label htmlFor="closure-corrective-action">
              Corrective Action Taken{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="closure-corrective-action"
              value={correctiveAction}
              onChange={(e) => setCorrectiveAction(e.target.value)}
              placeholder="Describe the corrective action taken to fix the issue..."
              rows={3}
              required
              className="bg-background border-input resize-none"
              data-ocid="closure-corrective-action-input"
            />
          </div>

          <PhotoUploadField
            photos={photos}
            onAdd={addPhotos}
            onRemove={removePhoto}
            canAddMore={canAddMore}
            uploading={uploading}
            uploadProgress={uploadProgress}
            enableCamera
            label="Work Proof Photos"
            maxPhotos={8}
          />

          <div className="space-y-1.5">
            <Label htmlFor="closure-cost">
              Cost Involved (₹){" "}
              <span className="text-muted-foreground text-xs">optional</span>
            </Label>
            <Input
              id="closure-cost"
              type="number"
              min="0"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="e.g. 1500"
              data-ocid="closure-cost-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="closure-parts">
              Part Numbers{" "}
              <span className="text-muted-foreground text-xs">
                comma-separated, optional
              </span>
            </Label>
            <Input
              id="closure-parts"
              type="text"
              value={partNumbers}
              onChange={(e) => setPartNumbers(e.target.value)}
              placeholder="e.g. BMS-001, MTR-220"
              data-ocid="closure-parts-input"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="closure-cancel-btn"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={submitClosure.isPending || uploading}
              data-ocid="closure-submit-btn"
            >
              {submitClosure.isPending || uploading
                ? "Submitting…"
                : "Submit for Approval"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Issue Table Row ───────────────────────────────────────────────────────────

function IssueTableRow({
  issue,
  technicianId,
  canClaim,
  canClose,
  canView,
}: {
  issue: IssueTicketSummary;
  technicianId: string;
  canClaim?: boolean;
  canClose?: boolean;
  canView?: boolean;
}) {
  const claimMut = useClaimIssue();
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  const handleClaim = async () => {
    try {
      await claimMut.mutateAsync({ id: issue.id, technicianId });
      toast.success("Issue claimed — start working on it!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to claim issue.",
      );
    }
  };

  const reportedDate = issue.createdAt
    ? new Date(Number(issue.createdAt) / 1_000_000).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        },
      )
    : "—";

  return (
    <>
      <tr
        className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors align-middle"
        data-ocid={`issue-row-${issue.id}`}
      >
        <td className="px-3 py-3 text-xs font-mono text-muted-foreground whitespace-nowrap">
          #{issue.id.toString()}
        </td>
        <td className="px-3 py-3">
          <FlagBadge flag={issue.flag} />
        </td>
        <td className="px-3 py-3 text-sm text-foreground max-w-[180px]">
          <p className="truncate" title={issue.description}>
            {issue.description}
          </p>
        </td>
        <td className="px-3 py-3 text-sm text-foreground whitespace-nowrap">
          {issue.vehicleModel}
        </td>
        <td className="px-3 py-3 text-sm text-muted-foreground whitespace-nowrap">
          {issue.route}
        </td>
        <td className="px-3 py-3 text-sm text-muted-foreground whitespace-nowrap">
          {issue.riderId}
        </td>
        <td className="px-3 py-3 text-xs text-muted-foreground whitespace-nowrap">
          {reportedDate}
        </td>
        <td className="px-3 py-3">
          <StatusBadge status={issue.status} />
        </td>
        <td className="px-3 py-3 whitespace-nowrap">
          {canClaim && (
            <Button
              size="sm"
              onClick={handleClaim}
              disabled={claimMut.isPending}
              data-ocid={`claim-btn-${issue.id}`}
            >
              <Wrench size={13} className="mr-1" />
              {claimMut.isPending ? "…" : "Claim"}
            </Button>
          )}
          {canClose && issue.status === IssueStatus.InProgress && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCloseModalOpen(true)}
              data-ocid={`close-btn-${issue.id}`}
            >
              <CheckCircle2 size={13} className="mr-1" />
              Submit Closure
            </Button>
          )}
          {canView && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setViewModalOpen(true)}
              data-ocid={`view-btn-${issue.id}`}
            >
              <Eye size={13} className="mr-1" />
              View
            </Button>
          )}
        </td>
      </tr>

      {closeModalOpen && (
        <CloseIssueModal
          issue={issue}
          technicianId={technicianId}
          onClose={() => setCloseModalOpen(false)}
        />
      )}
      {viewModalOpen && (
        <ViewIssueDialog
          id={issue.id}
          onClose={() => setViewModalOpen(false)}
        />
      )}
    </>
  );
}

// ─── Issue Table ──────────────────────────────────────────────────────────────

function IssueTable({
  issues,
  technicianId,
  canClaim,
  canClose,
  canView,
  emptyIcon,
  emptyText,
  emptyOcid,
}: {
  issues: IssueTicketSummary[];
  technicianId: string;
  canClaim?: boolean;
  canClose?: boolean;
  canView?: boolean;
  emptyIcon: React.ReactNode;
  emptyText: string;
  emptyOcid: string;
}) {
  if (issues.length === 0) {
    return (
      <div
        className="text-center py-12 text-muted-foreground"
        data-ocid={emptyOcid}
      >
        <div className="mx-auto mb-2 opacity-40 flex justify-center">
          {emptyIcon}
        </div>
        <p className="text-sm">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            {[
              "ID",
              "Flag",
              "Description",
              "Vehicle",
              "Route",
              "Rider",
              "Reported",
              "Status",
              "Action",
            ].map((h) => (
              <th
                key={h}
                className="px-3 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => (
            <IssueTableRow
              key={issue.id.toString()}
              issue={issue}
              technicianId={technicianId}
              canClaim={canClaim}
              canClose={canClose}
              canView={canView}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TechnicianIssues() {
  const { profile } = useAuth();
  const technicianId = profile?.username ?? profile?.name ?? "";

  const { data: rawOpenIssues = [], isLoading: loadingOpen } =
    useOpenIssuesByUsername(technicianId);
  const { data: myIssues = [], isLoading: loadingMine } =
    useMyIssues(technicianId);

  // Sort open issues oldest-first so long-standing issues appear at top
  const openIssues = [...rawOpenIssues].sort(
    (a, b) => Number(a.createdAt ?? 0) - Number(b.createdAt ?? 0),
  );

  const activeIssues = myIssues.filter(
    (i) =>
      i.status === IssueStatus.InProgress ||
      i.status === IssueStatus.PendingApproval,
  );
  const closedIssues = myIssues.filter(
    (i) => i.status === IssueStatus.Closed || i.status === IssueStatus.Rejected,
  );

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Issue Queue
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Claim open issues, submit work proofs with photos, and track your
          closure history.
        </p>
      </div>

      <Tabs defaultValue="open" className="w-full">
        <TabsList className="mb-4" data-ocid="issue-tabs">
          <TabsTrigger value="open" data-ocid="tab-open-issues">
            All Open ({loadingOpen ? "…" : openIssues.length})
          </TabsTrigger>
          <TabsTrigger value="mine" data-ocid="tab-my-issues">
            My Issues ({loadingMine ? "…" : activeIssues.length})
          </TabsTrigger>
          <TabsTrigger value="history" data-ocid="tab-issue-history">
            Closed ({loadingMine ? "…" : closedIssues.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="open">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <AlertTriangle size={15} className="text-blue-500" />
                Issues Available to Claim
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-1">
              {loadingOpen ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((k) => (
                    <Skeleton key={k} className="h-10 w-full rounded-md" />
                  ))}
                </div>
              ) : (
                <IssueTable
                  issues={openIssues}
                  technicianId={technicianId}
                  canClaim
                  emptyIcon={<CheckCircle2 size={32} />}
                  emptyText="No open issues — queue is clear! If issues were reported earlier, ask Admin to run Force Reconcile."
                  emptyOcid="open-issues-empty"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mine">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <Wrench size={15} className="text-yellow-500" />
                Issues You're Working On
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-1">
              {loadingMine ? (
                <div className="p-4 space-y-3">
                  {[1, 2].map((k) => (
                    <Skeleton key={k} className="h-10 w-full rounded-md" />
                  ))}
                </div>
              ) : (
                <IssueTable
                  issues={activeIssues}
                  technicianId={technicianId}
                  canClose
                  canView
                  emptyIcon={<Wrench size={32} />}
                  emptyText="No active issues. Claim from the Open Queue tab."
                  emptyOcid="active-issues-empty"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <CheckCircle2 size={15} className="text-green-500" />
                Closed &amp; Rejected Issues
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-1">
              {loadingMine ? (
                <div className="p-4 space-y-3">
                  {[1, 2].map((k) => (
                    <Skeleton key={k} className="h-10 w-full rounded-md" />
                  ))}
                </div>
              ) : (
                <IssueTable
                  issues={closedIssues}
                  technicianId={technicianId}
                  canView
                  emptyIcon={<X size={32} />}
                  emptyText="No closed issues yet."
                  emptyOcid="history-empty"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
