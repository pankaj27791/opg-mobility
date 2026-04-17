import { a9 as useParams, ah as useTechnicianProfile, ai as useSetTechnicianRating, r as reactExports, j as jsxRuntimeExports, S as Skeleton, l as Link, B as Button, ad as Wrench, a5 as Star, L as Label, K as ue, n as ChevronRight, R as IssueFlag, aj as useIssueTicket } from "./index-Bntxmx2y.js";
import { B as Badge } from "./badge-qZnNy2dt.js";
import { C as Card, d as CardContent, a as CardHeader, b as CardTitle } from "./card-Bodk1U_i.js";
import { T as Table, a as TableHeader, b as TableRow, c as TableHead, d as TableBody, e as TableCell } from "./table-CotqcGyV.js";
import { T as Textarea } from "./textarea-zvnDrpZF.js";
import { A as ArrowLeft } from "./arrow-left-DMk9JqVU.js";
import { C as CircleCheck } from "./circle-check-BGaXBfKZ.js";
import { C as Clock } from "./clock-DetxYqMB.js";
import { D as DollarSign } from "./dollar-sign-CKbj-CTx.js";
import { A as Award } from "./award-Ckgm3KYf.js";
import { L as LoaderCircle } from "./loader-circle-CqWEzYuV.js";
import { P as Package } from "./package-DEcQjPBt.js";
import { C as Calendar } from "./calendar-B3no0Ycp.js";
import { C as ChevronDown } from "./chevron-down-B498bwef.js";
function formatDate(ts) {
  return new Date(Number(ts) / 1e6).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
const flagColors = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Electrical]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Software]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Performance]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border"
};
function scoreLabel(score) {
  if (score >= 4.5) return "Excellent";
  if (score >= 3.5) return "Very Good";
  if (score >= 2.5) return "Good";
  if (score >= 1.5) return "Needs Improvement";
  return "Poor";
}
function scoreColorClass(score) {
  if (score >= 4) return "text-green-600 bg-green-50 border-green-200";
  if (score >= 3) return "text-yellow-700 bg-yellow-50 border-yellow-200";
  return "text-orange-700 bg-orange-50 border-orange-200";
}
function StarSelector({
  value,
  onChange
}) {
  const [hovered, setHovered] = reactExports.useState(0);
  const active = hovered || value;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1", "aria-label": "Select rating", children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      "aria-label": `${n} star${n > 1 ? "s" : ""}`,
      className: `text-3xl transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ${n <= active ? "text-yellow-500" : "text-muted-foreground/30"}`,
      onClick: () => onChange(n),
      onMouseEnter: () => setHovered(n),
      onMouseLeave: () => setHovered(0),
      children: "★"
    },
    n
  )) });
}
function StarDisplay({
  score,
  size = "md"
}) {
  const sizeCls = size === "lg" ? "text-3xl" : size === "md" ? "text-xl" : "text-sm";
  const colorCls = score >= 4 ? "text-green-500" : score >= 3 ? "text-yellow-500" : "text-orange-500";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: `inline-flex items-center gap-0.5 ${sizeCls}`,
      "aria-label": `Rating: ${score.toFixed(1)} out of 5 stars`,
      role: "img",
      children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: score >= n ? colorCls : "text-muted-foreground/30",
          children: score >= n ? "★" : score > n - 1 ? "⯨" : "☆"
        },
        n
      ))
    }
  );
}
function StatCard({
  icon,
  value,
  label,
  colorClass = ""
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: `border-border ${colorClass}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-display font-bold text-foreground mt-1", children: value })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-0.5 text-muted-foreground", children: icon })
  ] }) }) });
}
function IssueHistoryRowDetail({ ticketId }) {
  const { data: ticket, isLoading } = useIssueTicket(ticketId);
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(TableRow, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { colSpan: 8, className: "bg-muted/10 px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-2/3" }) }) });
  }
  if (!ticket || !ticket.workDescription && !ticket.correctiveAction) {
    return null;
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(TableRow, { className: "bg-muted/10 border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { colSpan: 8, className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
    ticket.workDescription && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-md border border-border bg-background px-3 py-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-muted-foreground mb-1", children: "What I Did" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground leading-relaxed whitespace-pre-wrap", children: ticket.workDescription })
    ] }),
    ticket.correctiveAction && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-md border border-border bg-background px-3 py-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-muted-foreground mb-1", children: "Corrective Action Taken" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground leading-relaxed whitespace-pre-wrap", children: ticket.correctiveAction })
    ] })
  ] }) }) });
}
function IssueHistoryRow({ entry }) {
  const [expanded, setExpanded] = reactExports.useState(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      TableRow,
      {
        className: "border-border hover:bg-muted/30 cursor-pointer",
        onClick: () => setExpanded((v) => !v),
        onKeyDown: (e) => e.key === "Enter" && setExpanded((v) => !v),
        tabIndex: 0,
        "data-ocid": `admin-tech-issue-${entry.ticketId}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "font-mono text-xs text-muted-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
            expanded ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { size: 12 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 12 }),
            "#",
            entry.ticketId.toString()
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Badge,
            {
              variant: "outline",
              className: `text-xs ${flagColors[entry.flag] ?? flagColors[IssueFlag.Other]}`,
              children: entry.flag
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "max-w-[140px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm truncate", title: entry.description, children: entry.description }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-sm hidden sm:table-cell", children: entry.vehicleModel }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-xs text-muted-foreground hidden md:table-cell", children: formatDate(entry.closedAt) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-right text-sm font-medium hidden sm:table-cell", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: entry.daysToClose > 7 ? "text-orange-600" : "text-foreground",
              children: [
                entry.daysToClose.toFixed(1),
                "d"
              ]
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-right text-sm font-medium hidden md:table-cell", children: entry.cost != null ? `₹${entry.cost.toFixed(2)}` : "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "hidden lg:table-cell", children: entry.partNumbers.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-1", children: [
            entry.partNumbers.slice(0, 2).map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "inline-flex items-center rounded border border-border bg-muted/40 px-1.5 py-0.5 text-xs font-mono",
                children: p
              },
              p
            )),
            entry.partNumbers.length > 2 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
              "+",
              entry.partNumbers.length - 2
            ] })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "—" }) })
        ]
      }
    ),
    expanded && /* @__PURE__ */ jsxRuntimeExports.jsx(IssueHistoryRowDetail, { ticketId: entry.ticketId })
  ] });
}
function IssueHistoryTable({
  issueList
}) {
  if (issueList.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex flex-col items-center justify-center py-12 text-center",
        "data-ocid": "admin-tech-no-history",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 32, className: "text-muted-foreground mb-3 opacity-50" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground", children: "No closed issues yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Issues closed by this technician will appear here" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { className: "border-border hover:bg-transparent", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground", children: "Issue ID" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground", children: "Flag" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground", children: "Description" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden sm:table-cell", children: "Vehicle" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden md:table-cell", children: "Closed Date" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground text-right hidden sm:table-cell", children: "Days" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground text-right hidden md:table-cell", children: "Cost" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-xs text-muted-foreground hidden lg:table-cell", children: "Part Numbers" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: issueList.map((entry) => /* @__PURE__ */ jsxRuntimeExports.jsx(IssueHistoryRow, { entry }, entry.ticketId.toString())) })
  ] }) });
}
function AdminTechnicianProfile() {
  const params = useParams({ strict: false });
  const technicianId = params.username ?? "";
  const { data, isLoading } = useTechnicianProfile(technicianId);
  const setRating = useSetTechnicianRating();
  const [selectedRating, setSelectedRating] = reactExports.useState(0);
  const [ratingComment, setRatingComment] = reactExports.useState("");
  const handleSaveRating = async () => {
    if (!selectedRating) {
      ue.error("Please select a star rating.");
      return;
    }
    try {
      await setRating.mutateAsync({ technicianId, rating: selectedRating });
      ue.success("Technician rating updated.");
      setSelectedRating(0);
      setRatingComment("");
    } catch (err) {
      ue.error(
        err instanceof Error ? err.message : "Failed to update rating."
      );
    }
  };
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 max-w-3xl mx-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-48" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-24 w-full rounded-xl" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-4", children: [1, 2, 3].map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-28 rounded-xl" }, k)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-72 rounded-xl" })
    ] });
  }
  if (!data) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-3xl mx-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/admin/users", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "ghost",
            size: "icon",
            className: "h-9 w-9",
            "aria-label": "Back to Users",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 16 })
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Technician Profile" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "bg-card border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        CardContent,
        {
          className: "py-16 text-center",
          "data-ocid": "tech-profile-not-found",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Wrench,
              {
                size: 36,
                className: "mx-auto text-muted-foreground mb-3 opacity-50"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground", children: "Technician not found" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground mt-1", children: [
              "No profile data found for",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono", children: [
                "@",
                technicianId
              ] })
            ] })
          ]
        }
      ) })
    ] });
  }
  const { rating, issueList } = data;
  const aiScoreOutOf5 = rating.aiScore * 5;
  const adminRating = rating.adminRating ? Number(rating.adminRating) : null;
  const displayScore = adminRating ?? aiScoreOutOf5;
  const totalCost = issueList.reduce((sum, e) => sum + (e.cost ?? 0), 0);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 max-w-3xl mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/admin/users", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          variant: "ghost",
          size: "icon",
          className: "h-9 w-9",
          "aria-label": "Back to Users",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 16 })
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Technician Profile" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground mt-0.5", children: [
          "Performance overview for",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-medium text-foreground", children: [
            "@",
            technicianId
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "bg-card border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-4 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orange-50 border border-orange-200 text-xl font-bold font-display text-orange-700", children: technicianId.charAt(0).toUpperCase() }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-lg font-display font-bold text-foreground", children: rating.username ?? technicianId }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center rounded-full border border-orange-200 bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-700", children: "Technician" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
              "@",
              technicianId
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(StarDisplay, { score: displayScore, size: "md" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-semibold text-foreground", children: displayScore.toFixed(1) })
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatCard,
        {
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 22, className: "text-green-500" }),
          value: Number(rating.totalIssuesClosed).toString(),
          label: "Total Issues Closed",
          colorClass: "bg-card"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatCard,
        {
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 22, className: "text-yellow-500" }),
          value: `${rating.avgDaysToClose.toFixed(1)}d`,
          label: "Avg Closure Time",
          colorClass: "bg-card"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatCard,
        {
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(DollarSign, { size: 22, className: "text-primary" }),
          value: totalCost > 0 ? `₹${totalCost.toLocaleString("en-IN")}` : "—",
          label: "Total Cost Handled",
          colorClass: "bg-card"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "bg-card border-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "font-display text-base flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { size: 18, className: "text-primary" }),
          "AI Performance Score"
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `inline-flex flex-col items-center rounded-xl border px-5 py-3 ${scoreColorClass(aiScoreOutOf5)}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl font-display font-bold", children: aiScoreOutOf5.toFixed(1) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium mt-0.5", children: scoreLabel(aiScoreOutOf5) })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(StarDisplay, { score: aiScoreOutOf5, size: "lg" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Based on issues closed, speed & quality" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-border bg-muted/20 px-3 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 11 }),
                " Issues Closed"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-display font-semibold mt-0.5", children: Number(rating.totalIssuesClosed) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-border bg-muted/20 px-3 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 11 }),
                " Avg Days"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-display font-semibold mt-0.5", children: rating.avgDaysToClose.toFixed(1) })
            ] })
          ] }),
          adminRating != null && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Badge,
            {
              variant: "outline",
              className: "bg-primary/10 text-primary border-primary/20 text-xs",
              children: [
                "Admin rated: ",
                adminRating,
                "/5"
              ]
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "bg-card border-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "font-display text-base flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { size: 18, className: "text-yellow-500" }),
          "Admin Rating"
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
          adminRating != null && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `inline-flex flex-col items-center rounded-xl border px-4 py-2.5 ${scoreColorClass(adminRating)}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-2xl font-display font-bold", children: adminRating }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium", children: "/ 5" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(StarDisplay, { score: adminRating, size: "md" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-sm font-medium", children: adminRating != null ? "Update Rating" : "Set Rating" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              StarSelector,
              {
                value: selectedRating,
                onChange: setSelectedRating
              }
            ),
            selectedRating > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              selectedRating,
              "/5 — ",
              scoreLabel(selectedRating)
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              value: ratingComment,
              onChange: (e) => setRatingComment(e.target.value),
              placeholder: "Optional note about performance…",
              rows: 2,
              className: "bg-background border-input resize-none text-sm",
              "data-ocid": "tech-rating-comment"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              size: "sm",
              onClick: handleSaveRating,
              disabled: !selectedRating || setRating.isPending,
              className: "w-full gap-1.5",
              "data-ocid": "save-tech-rating-btn",
              children: setRating.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 14, className: "animate-spin" }),
                "Saving…"
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { size: 13 }),
                "Save Rating"
              ] })
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "bg-card border-border", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "font-display text-base flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Package, { size: 18, className: "text-primary" }),
          "Issue Closure History",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-normal", children: "(click row for details)" })
        ] }),
        issueList.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", className: "text-xs font-medium", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { size: 11, className: "mr-1" }),
          issueList.length,
          " records"
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(IssueHistoryTable, { issueList }) })
    ] })
  ] });
}
export {
  AdminTechnicianProfile as default
};
