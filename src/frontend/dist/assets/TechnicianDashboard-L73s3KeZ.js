import { u as useAuth, aA as useOpenIssuesByUsername, aB as useMyIssues, a0 as IssueStatus, j as jsxRuntimeExports, ad as Wrench, l as Link, B as Button, S as Skeleton, aC as useClaimIssue, aD as useRouter, K as ue, R as IssueFlag } from "./index-Bntxmx2y.js";
import { B as Badge } from "./badge-qZnNy2dt.js";
import { C as Card, d as CardContent, a as CardHeader, b as CardTitle } from "./card-Bodk1U_i.js";
import { T as TriangleAlert } from "./triangle-alert-Pf2s6fl9.js";
import { C as Clock } from "./clock-DetxYqMB.js";
import { C as CircleCheck } from "./circle-check-BGaXBfKZ.js";
const FLAG_COLORS = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Software]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border"
};
function FlagBadge({ flag }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Badge,
    {
      variant: "outline",
      className: FLAG_COLORS[flag] ?? "bg-muted text-muted-foreground",
      children: String(flag)
    }
  );
}
function OpenIssueRow({
  issue,
  technicianId
}) {
  const claimMut = useClaimIssue();
  const router = useRouter();
  const handleClaim = async () => {
    try {
      await claimMut.mutateAsync({ id: issue.id, technicianId });
      ue.success("Issue claimed — head to My Issues to get started.");
      void router.navigate({ to: "/technician/issues" });
    } catch (err) {
      ue.error(
        err instanceof Error ? err.message : "Failed to claim issue."
      );
    }
  };
  const reportedDate = new Date(
    Number(issue.createdAt) / 1e6
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "tr",
    {
      className: "border-b border-border last:border-0 hover:bg-muted/30 transition-colors",
      "data-ocid": `open-issue-row-${issue.id}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-xs text-muted-foreground font-mono", children: [
          "#",
          issue.id.toString()
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FlagBadge, { flag: issue.flag }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-foreground max-w-[200px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate", title: issue.description, children: issue.description }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-foreground", children: issue.vehicleModel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-muted-foreground", children: issue.route }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-muted-foreground", children: issue.riderId }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-muted-foreground whitespace-nowrap", children: reportedDate }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            size: "sm",
            onClick: handleClaim,
            disabled: claimMut.isPending,
            "data-ocid": `claim-issue-btn-${issue.id}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 13, className: "mr-1.5" }),
              claimMut.isPending ? "Claiming…" : "Claim"
            ]
          }
        ) })
      ]
    }
  );
}
function TechnicianDashboard() {
  const { profile } = useAuth();
  const technicianId = (profile == null ? void 0 : profile.username) ?? (profile == null ? void 0 : profile.name) ?? "";
  const { data: openIssues = [], isLoading: loadingOpen } = useOpenIssuesByUsername(technicianId);
  const { data: myIssues = [], isLoading: loadingMine } = useMyIssues(technicianId);
  const inProgress = myIssues.filter(
    (i) => i.status === IssueStatus.InProgress
  );
  const pendingApproval = myIssues.filter(
    (i) => i.status === IssueStatus.PendingApproval
  );
  const closed = myIssues.filter((i) => i.status === IssueStatus.Closed);
  const stats = [
    {
      label: "Open in Queue",
      value: loadingOpen ? "—" : openIssues.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { size: 20, className: "text-blue-600" }),
      bg: "bg-blue-50 border-blue-100",
      link: "/technician/issues"
    },
    {
      label: "My In-Progress",
      value: loadingMine ? "—" : inProgress.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 20, className: "text-yellow-600" }),
      bg: "bg-yellow-50 border-yellow-100",
      link: "/technician/issues"
    },
    {
      label: "Pending Approval",
      value: loadingMine ? "—" : pendingApproval.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 20, className: "text-orange-600" }),
      bg: "bg-orange-50 border-orange-100",
      link: "/technician/issues"
    },
    {
      label: "Issues Closed",
      value: loadingMine ? "—" : closed.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 20, className: "text-green-600" }),
      bg: "bg-green-50 border-green-100",
      link: "/technician/profile"
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "Technician Dashboard" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground text-sm mt-1", children: [
        "Welcome back, ",
        (profile == null ? void 0 : profile.name) ?? "Technician",
        ". Here's your issue overview."
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4", children: stats.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      Link,
      {
        to: s.link,
        "data-ocid": `stat-card-${s.label.replace(/\s+/g, "-").toLowerCase()}`,
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Card,
          {
            className: `border ${s.bg} hover:shadow-md transition-smooth cursor-pointer`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-4 flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shrink-0", children: s.icon }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-display font-bold text-foreground", children: s.value }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground truncate", children: s.label })
              ] })
            ] })
          }
        )
      },
      s.label
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { size: 16, className: "text-blue-500" }),
          "Open Issue Queue"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/technician/issues", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "outline",
            size: "sm",
            "data-ocid": "technician-view-all-open",
            children: "View All Issues"
          }
        ) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-0", children: loadingOpen ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 space-y-3", children: [1, 2, 3].map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full rounded-md" }, k)) }) : openIssues.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "text-center py-12 text-muted-foreground",
          "data-ocid": "technician-queue-empty",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 32, className: "mx-auto mb-2 opacity-40" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: "No open issues — queue is clear!" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs mt-1 text-muted-foreground", children: "If issues were reported before the system was set up, ask Admin to run Force Reconcile." })
          ]
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "overflow-x-auto", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b border-border bg-muted/30", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "ID" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Flag" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Description" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Vehicle" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Route" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Rider" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Reported" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide", children: "Action" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: [...openIssues].sort((a, b) => Number(a.createdAt) - Number(b.createdAt)).slice(0, 15).map((issue) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            OpenIssueRow,
            {
              issue,
              technicianId
            },
            issue.id.toString()
          )) })
        ] }),
        openIssues.length > 15 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-3 border-t border-border text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/technician/issues", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: "ghost",
            size: "sm",
            "data-ocid": "technician-see-more-open",
            children: [
              "See all ",
              openIssues.length,
              " open issues →"
            ]
          }
        ) }) })
      ] }) })
    ] }),
    !loadingMine && inProgress.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 16, className: "text-yellow-500" }),
        "Currently In Progress"
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-2", children: inProgress.slice(0, 5).map((issue) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex items-center justify-between rounded-md border border-border bg-muted/20 px-4 py-3 gap-3",
          "data-ocid": `active-issue-row-${issue.id}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium text-foreground truncate", children: [
                "#",
                issue.id.toString(),
                " — ",
                issue.vehicleModel
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground truncate mt-0.5", children: issue.description })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/technician/issues", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                variant: "outline",
                size: "sm",
                "data-ocid": `goto-issue-${issue.id}`,
                children: "Submit Closure"
              }
            ) })
          ]
        },
        issue.id.toString()
      )) })
    ] })
  ] });
}
export {
  TechnicianDashboard as default
};
