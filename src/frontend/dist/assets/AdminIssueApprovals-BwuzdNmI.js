import { c as createLucideIcon, u as useAuth, ac as useAdminPendingApprovals, r as reactExports, j as jsxRuntimeExports, ad as Wrench, S as Skeleton, B as Button, ae as useAdminForceReconcile, R as IssueFlag, af as useAdminApproveIssue, D as Dialog, F as DialogContent, G as DialogHeader, H as DialogTitle, J as DialogFooter, K as ue, ag as useAdminRejectIssue } from "./index-Bntxmx2y.js";
import { B as Badge } from "./badge-qZnNy2dt.js";
import { C as Card, a as CardHeader, b as CardTitle, d as CardContent } from "./card-Bodk1U_i.js";
import { T as Table, a as TableHeader, b as TableRow, c as TableHead, d as TableBody, e as TableCell } from "./table-CotqcGyV.js";
import { T as Textarea } from "./textarea-zvnDrpZF.js";
import { P as PhotoGallery } from "./PhotoGallery-BrFeGiHF.js";
import { C as Clock } from "./clock-DetxYqMB.js";
import { C as CircleCheck } from "./circle-check-BGaXBfKZ.js";
import { C as CircleAlert } from "./circle-alert-DDZSXNZW.js";
import { L as LoaderCircle } from "./loader-circle-CqWEzYuV.js";
import { R as RefreshCw } from "./refresh-cw-CxYiEfY7.js";
import { D as DollarSign } from "./dollar-sign-CKbj-CTx.js";
import { P as Package } from "./package-DEcQjPBt.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m15 9-6 6", key: "1uzhvr" }],
  ["path", { d: "m9 9 6 6", key: "z0biqf" }]
];
const CircleX = createLucideIcon("circle-x", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
];
const Image = createLucideIcon("image", __iconNode);
function formatDate(ts) {
  return new Date(Number(ts) / 1e6).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
function daysOpen(createdAt) {
  const ms = Date.now() - Number(createdAt) / 1e6;
  return Math.max(0, Math.floor(ms / (1e3 * 60 * 60 * 24)));
}
const flagColors = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Software]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border"
};
function FlagBadge({ flag }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Badge,
    {
      variant: "outline",
      className: `text-xs font-medium ${flagColors[flag] ?? flagColors[IssueFlag.Other]}`,
      children: flag
    }
  );
}
function ForceReconcileButton({ adminUsername }) {
  const reconcile = useAdminForceReconcile();
  const handleReconcile = async () => {
    try {
      const count = await reconcile.mutateAsync(adminUsername);
      const n = Number(count);
      if (n === 0) {
        ue.success("Reconcile complete — no missing tickets found.");
      } else {
        ue.success(
          `Reconcile complete — ${n} old issue ticket${n === 1 ? "" : "s"} backfilled into the queue.`
        );
      }
    } catch (err) {
      ue.error(
        err instanceof Error ? err.message : "Force reconcile failed."
      );
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Button,
    {
      variant: "outline",
      size: "sm",
      onClick: handleReconcile,
      disabled: reconcile.isPending,
      className: "gap-1.5 text-xs text-muted-foreground border-dashed",
      title: "Backfill issue tickets for any test records that were submitted before the ticket system was set up",
      "data-ocid": "admin-force-reconcile-btn",
      children: [
        reconcile.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 13, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { size: 13 }),
        reconcile.isPending ? "Running…" : "Force Reconcile"
      ]
    }
  );
}
function RejectModal({
  ticket,
  adminUsername,
  onClose
}) {
  const rejectIssue = useAdminRejectIssue();
  const [reason, setReason] = reactExports.useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      ue.error("Rejection reason is required.");
      return;
    }
    try {
      await rejectIssue.mutateAsync({
        id: ticket.id,
        adminUsername,
        reason: reason.trim()
      });
      ue.success("Issue closure rejected.");
      onClose();
    } catch (err) {
      ue.error(
        err instanceof Error ? err.message : "Failed to reject issue."
      );
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (v) => !v && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    DialogContent,
    {
      className: "sm:max-w-md bg-background border-border",
      "data-ocid": "reject-issue-modal",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { className: "flex items-center gap-2 text-destructive font-display", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { size: 18 }),
          "Reject Closure — Ticket #",
          ticket.id.toString()
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-foreground", children: ticket.vehicleModel }),
          " ",
          "· ",
          ticket.description
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-3 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              value: reason,
              onChange: (e) => setReason(e.target.value),
              placeholder: "Explain why this closure is being rejected…",
              rows: 4,
              required: true,
              className: "bg-background border-input resize-none",
              "data-ocid": "reject-reason-input"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: onClose,
                "data-ocid": "reject-cancel-btn",
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "submit",
                variant: "destructive",
                disabled: rejectIssue.isPending || !reason.trim(),
                "data-ocid": "reject-confirm-btn",
                children: rejectIssue.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 14, className: "mr-1.5 animate-spin" }),
                  "Rejecting…"
                ] }) : "Reject"
              }
            )
          ] })
        ] })
      ]
    }
  ) });
}
function ReviewModal({
  ticket,
  adminUsername,
  onClose
}) {
  const approveIssue = useAdminApproveIssue();
  const [showReject, setShowReject] = reactExports.useState(false);
  const handleApprove = async () => {
    try {
      await approveIssue.mutateAsync({ id: ticket.id, adminUsername });
      ue.success("Issue approved and closed successfully.");
      onClose();
    } catch (err) {
      ue.error(
        err instanceof Error ? err.message : "Failed to approve issue."
      );
    }
  };
  if (showReject) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      RejectModal,
      {
        ticket,
        adminUsername,
        onClose: () => {
          setShowReject(false);
          onClose();
        }
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (v) => !v && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    DialogContent,
    {
      className: "sm:max-w-2xl bg-background border-border overflow-y-auto max-h-[90vh]",
      "data-ocid": `review-modal-${ticket.id}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { className: "flex items-center gap-2 font-display", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 18, className: "text-primary" }),
          "Review Closure — Ticket #",
          ticket.id.toString()
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-border bg-muted/20 p-4 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Issue Context" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(FlagBadge, { flag: ticket.flag }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Badge,
                {
                  variant: "outline",
                  className: "bg-orange-100 text-orange-700 border-orange-200 text-xs",
                  children: ticket.status
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: ticket.description }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground text-xs", children: "Vehicle" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: ticket.vehicleModel })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground text-xs", children: "Route" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: ticket.route })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground text-xs", children: "Rider" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: ticket.riderId })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground text-xs", children: "Reported" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: formatDate(ticket.createdAt) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground text-xs", children: "Days Open" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-medium", children: [
                  daysOpen(ticket.createdAt),
                  " days"
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-border bg-card p-4 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Technician Closure Details" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Wrench,
                  {
                    size: 14,
                    className: "mt-0.5 text-muted-foreground shrink-0"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Technician" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: ticket.assignedTechnicianId ?? "—" })
                ] })
              ] }),
              ticket.cost != null && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  DollarSign,
                  {
                    size: 14,
                    className: "mt-0.5 text-muted-foreground shrink-0"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Total Cost" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium text-foreground", children: [
                    "₹",
                    ticket.cost.toFixed(2)
                  ] })
                ] })
              ] }),
              ticket.submittedAt != null && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Clock,
                  {
                    size: 14,
                    className: "mt-0.5 text-muted-foreground shrink-0"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Submitted At" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: formatDate(ticket.submittedAt) })
                ] })
              ] })
            ] }),
            ticket.partNumbers.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 pt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Package,
                {
                  size: 14,
                  className: "mt-0.5 text-muted-foreground shrink-0"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mb-1", children: "Part Numbers" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: ticket.partNumbers.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "inline-flex items-center rounded-md border border-border bg-muted/40 px-2 py-0.5 text-xs font-mono",
                    children: p
                  },
                  p
                )) })
              ] })
            ] }),
            ticket.workDescription && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-border bg-muted/20 px-3 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-muted-foreground mb-1", children: "What I Did" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground whitespace-pre-wrap leading-relaxed", children: ticket.workDescription })
            ] }),
            ticket.correctiveAction && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-border bg-muted/20 px-3 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-muted-foreground mb-1", children: "Corrective Action Taken" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground whitespace-pre-wrap leading-relaxed", children: ticket.correctiveAction })
            ] })
          ] }),
          ticket.workProofUrls.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { size: 13 }),
              "Work Proof Photos (",
              ticket.workProofUrls.length,
              ")"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(PhotoGallery, { urls: ticket.workProofUrls, maxVisible: 6 })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "flex gap-2 pt-2 border-t border-border", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              type: "button",
              variant: "outline",
              className: "flex-1 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/5",
              onClick: () => setShowReject(true),
              "data-ocid": `review-reject-${ticket.id}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { size: 15 }),
                "Reject"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              className: "flex-1 gap-1.5 bg-green-600 hover:bg-green-700 text-white",
              onClick: handleApprove,
              disabled: approveIssue.isPending,
              "data-ocid": `review-approve-${ticket.id}`,
              children: approveIssue.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 14, className: "animate-spin" }),
                "Approving…"
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 15 }),
                "Approve & Close"
              ] })
            }
          )
        ] })
      ]
    }
  ) });
}
function AdminIssueApprovals() {
  const { profile } = useAuth();
  const adminUsername = (profile == null ? void 0 : profile.username) ?? (profile == null ? void 0 : profile.name) ?? "";
  const { data: pendingTickets = [], isLoading } = useAdminPendingApprovals(
    adminUsername || void 0
  );
  const [reviewTicket, setReviewTicket] = reactExports.useState(null);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-4 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Issue Approvals" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Review technician closure submissions and approve or reject them." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 flex-wrap", children: [
        adminUsername && /* @__PURE__ */ jsxRuntimeExports.jsx(ForceReconcileButton, { adminUsername }),
        !isLoading && pendingTickets.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Badge,
          {
            variant: "outline",
            className: "bg-orange-100 text-orange-700 border-orange-200 text-sm px-3 py-1 shrink-0",
            "data-ocid": "pending-count-badge",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 13, className: "mr-1.5" }),
              pendingTickets.length,
              " Pending"
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "bg-card border-border", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "font-display text-base flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 18, className: "text-primary" }),
        "Pending Approvals"
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-0", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 space-y-3", children: [1, 2, 3].map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-14 w-full rounded-lg" }, k)) }) : pendingTickets.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex flex-col items-center justify-center py-16 text-center",
          "data-ocid": "approvals-empty",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 36, className: "text-green-500 mb-3" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground", children: "All caught up!" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "No issue closures pending your approval right now." })
          ]
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { className: "border-border hover:bg-transparent", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground", children: "Ticket ID" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground", children: "Flag" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground", children: "Description" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden sm:table-cell", children: "Vehicle" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden md:table-cell", children: "Rider" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden lg:table-cell", children: "Technician" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground text-right hidden md:table-cell", children: "Cost" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden lg:table-cell", children: "Parts" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground text-right hidden sm:table-cell", children: "Days Open" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground text-right", children: "Actions" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: pendingTickets.map((ticket) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          TableRow,
          {
            className: "border-border hover:bg-muted/30 cursor-pointer",
            "data-ocid": `approval-row-${ticket.id}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(TableCell, { className: "font-mono text-xs text-muted-foreground", children: [
                "#",
                ticket.id.toString()
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(FlagBadge, { flag: ticket.flag }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "max-w-[160px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "p",
                {
                  className: "text-sm truncate",
                  title: ticket.description,
                  children: ticket.description
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-sm hidden sm:table-cell", children: ticket.vehicleModel }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-xs text-muted-foreground hidden md:table-cell", children: ticket.riderId }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-xs text-muted-foreground hidden lg:table-cell", children: ticket.assignedTechnicianId ?? "—" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-right text-sm font-medium hidden md:table-cell", children: ticket.cost != null ? `₹${ticket.cost.toFixed(2)}` : "—" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "hidden lg:table-cell", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: ticket.partNumbers.length > 0 ? ticket.partNumbers.slice(0, 2).join(", ") + (ticket.partNumbers.length > 2 ? ` +${ticket.partNumbers.length - 2}` : "") : "—" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-right hidden sm:table-cell", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "span",
                {
                  className: `text-xs font-medium ${daysOpen(ticket.createdAt) > 7 ? "text-red-600" : daysOpen(ticket.createdAt) > 3 ? "text-yellow-600" : "text-muted-foreground"}`,
                  children: [
                    daysOpen(ticket.createdAt),
                    "d"
                  ]
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  size: "sm",
                  variant: "outline",
                  className: "h-8 gap-1.5 text-xs",
                  onClick: () => setReviewTicket(ticket),
                  "data-ocid": `review-btn-${ticket.id}`,
                  children: "Review"
                }
              ) })
            ]
          },
          ticket.id.toString()
        )) })
      ] }) }) })
    ] }),
    !isLoading && pendingTickets.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 rounded-xl border border-border bg-muted/20 px-4 py-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        CircleAlert,
        {
          size: 16,
          className: "mt-0.5 shrink-0 text-muted-foreground"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground leading-relaxed", children: [
        "Click ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Review" }),
        " on any row to see full issue details, proof photos, cost breakdown, and part numbers before approving or rejecting. Use ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Force Reconcile" }),
        " to backfill tickets for older test records that were reported before the ticket system was set up."
      ] })
    ] }),
    reviewTicket && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ReviewModal,
      {
        ticket: reviewTicket,
        adminUsername,
        onClose: () => setReviewTicket(null)
      }
    )
  ] });
}
export {
  AdminIssueApprovals as default
};
