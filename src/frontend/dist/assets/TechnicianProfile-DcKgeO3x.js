import { u as useAuth, ah as useTechnicianProfile, j as jsxRuntimeExports, S as Skeleton, ad as Wrench, T as User, a5 as Star, r as reactExports, n as ChevronRight, R as IssueFlag, aj as useIssueTicket } from "./index-Bntxmx2y.js";
import { B as Badge } from "./badge-qZnNy2dt.js";
import { C as Card, a as CardHeader, b as CardTitle, d as CardContent } from "./card-Bodk1U_i.js";
import { C as CircleCheck } from "./circle-check-BGaXBfKZ.js";
import { C as Clock } from "./clock-DetxYqMB.js";
import { D as DollarSign } from "./dollar-sign-CKbj-CTx.js";
import { A as Award } from "./award-Ckgm3KYf.js";
import { C as Calendar } from "./calendar-B3no0Ycp.js";
import { C as ChevronDown } from "./chevron-down-B498bwef.js";
const FLAG_COLORS = {
  [IssueFlag.Safety]: "bg-red-100 text-red-700 border-red-200",
  [IssueFlag.Software]: "bg-purple-100 text-purple-700 border-purple-200",
  [IssueFlag.Mechanical]: "bg-orange-100 text-orange-700 border-orange-200",
  [IssueFlag.Performance]: "bg-yellow-100 text-yellow-700 border-yellow-200",
  [IssueFlag.Electrical]: "bg-blue-100 text-blue-700 border-blue-200",
  [IssueFlag.Other]: "bg-muted text-muted-foreground border-border"
};
function formatDate(ts) {
  return new Date(Number(ts) / 1e6).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
function scoreColorClass(score) {
  if (score >= 4) return "text-green-600";
  if (score >= 3) return "text-yellow-600";
  return "text-red-600";
}
function scoreBgClass(score) {
  if (score >= 4) return "border-green-200 bg-green-50";
  if (score >= 3) return "border-yellow-200 bg-yellow-50";
  return "border-red-200 bg-red-50";
}
function scoreLabel(score) {
  if (score >= 4.5) return "Excellent";
  if (score >= 4) return "Very Good";
  if (score >= 3) return "Good";
  if (score >= 2) return "Needs Improvement";
  return "Poor";
}
function StarDisplay({ score }) {
  const colorCls = scoreColorClass(score);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: `inline-flex items-center gap-0.5 text-xl ${colorCls}`,
      "aria-label": `Rating: ${score.toFixed(1)} out of 5`,
      role: "img",
      children: [1, 2, 3, 4, 5].map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        Star,
        {
          size: 18,
          className: s <= Math.round(score) ? `fill-current ${colorCls}` : "text-muted-foreground/30"
        },
        s
      ))
    }
  );
}
function StatCard({
  icon,
  label,
  value,
  sub
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "bg-card border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-4 flex items-center gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shrink-0 text-primary", children: icon }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-display font-bold text-foreground", children: value }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground truncate", children: label }),
      sub && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: sub })
    ] })
  ] }) });
}
function ClosureRowDetail({ ticketId }) {
  const { data: ticket, isLoading } = useIssueTicket(ticketId);
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 9, className: "px-4 py-3 bg-muted/10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-2/3" }) }) });
  }
  if (!ticket || !ticket.workDescription && !ticket.correctiveAction) {
    return null;
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "border-b border-border bg-muted/10", children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 9, className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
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
function ClosureRow({ entry }) {
  const [expanded, setExpanded] = reactExports.useState(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "tr",
      {
        className: "border-b border-border last:border-0 transition-colors align-middle hover:bg-muted/20 cursor-pointer",
        onClick: () => setExpanded((v) => !v),
        onKeyDown: (e) => e.key === "Enter" && setExpanded((v) => !v),
        tabIndex: 0,
        "data-ocid": `tech-issue-entry-${entry.ticketId}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs font-mono text-muted-foreground whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
            expanded ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { size: 12 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 12 }),
            "#",
            entry.ticketId.toString()
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Badge,
            {
              variant: "outline",
              className: FLAG_COLORS[entry.flag] ?? "bg-muted text-muted-foreground",
              children: String(entry.flag)
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-foreground max-w-[180px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate", title: entry.description, children: entry.description }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-foreground whitespace-nowrap", children: entry.vehicleModel }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm text-muted-foreground whitespace-nowrap", children: entry.route }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-muted-foreground whitespace-nowrap", children: formatDate(entry.closedAt) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-sm font-medium text-foreground text-right whitespace-nowrap", children: [
            entry.daysToClose.toFixed(1),
            "d"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-sm font-medium text-foreground text-right whitespace-nowrap", children: entry.cost != null ? `₹${entry.cost.toFixed(2)}` : "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-muted-foreground", children: entry.partNumbers.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex flex-wrap gap-1", children: entry.partNumbers.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            Badge,
            {
              variant: "secondary",
              className: "text-xs font-mono",
              children: p
            },
            p
          )) }) : "—" })
        ]
      }
    ),
    expanded && /* @__PURE__ */ jsxRuntimeExports.jsx(ClosureRowDetail, { ticketId: entry.ticketId })
  ] });
}
function TechnicianProfile() {
  var _a;
  const { profile } = useAuth();
  const technicianId = (profile == null ? void 0 : profile.username) ?? (profile == null ? void 0 : profile.name) ?? "";
  const { data, isLoading } = useTechnicianProfile(technicianId);
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 p-4 sm:p-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-8 w-48" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-4", children: [1, 2, 3].map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-24 rounded-xl" }, k)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-48 rounded-xl" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-48 rounded-xl" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-64 rounded-xl" })
    ] });
  }
  const rating = data == null ? void 0 : data.rating;
  const issueList = (data == null ? void 0 : data.issueList) ?? [];
  const aiScore = rating ? rating.aiScore : 0;
  const adminRating = (rating == null ? void 0 : rating.adminRating) ? Number(rating.adminRating) : null;
  const displayScore = adminRating != null ? adminRating : aiScore;
  const totalClosed = rating ? Number(rating.totalIssuesClosed) : 0;
  const avgDays = rating ? rating.avgDaysToClose : 0;
  const totalCost = issueList.reduce((sum, e) => sum + (e.cost ?? 0), 0);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 border border-primary/20 text-xl font-bold font-display text-primary", children: ((_a = profile == null ? void 0 : profile.name) == null ? void 0 : _a.charAt(0).toUpperCase()) ?? "T" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: (profile == null ? void 0 : profile.name) ?? "Technician" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mt-1 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Badge,
            {
              variant: "outline",
              className: "bg-primary/10 text-primary border-primary/20 text-xs",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 10, className: "mr-1" }),
                " Technician"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
            "@",
            technicianId
          ] }),
          (profile == null ? void 0 : profile.createdAt) && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
            "Member since",
            " ",
            new Date(
              Number(profile.createdAt) / 1e6
            ).toLocaleDateString()
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatCard,
        {
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 20 }),
          label: "Total Closed",
          value: totalClosed.toString()
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatCard,
        {
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 20 }),
          label: "Avg Closure Time",
          value: totalClosed > 0 ? `${avgDays.toFixed(1)}d` : "—",
          sub: "days per issue"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StatCard,
        {
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(DollarSign, { size: 20 }),
          label: "Total Cost Handled",
          value: totalCost > 0 ? `₹${totalCost.toLocaleString("en-IN")}` : "—",
          sub: "across all issues"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "bg-card border-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base flex items-center gap-2 font-display", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { size: 18, className: "text-primary" }),
          "Performance Rating"
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-4", children: rating ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `inline-flex flex-col items-center rounded-xl border px-5 py-3 ${scoreBgClass(displayScore)}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `text-3xl font-display font-bold ${scoreColorClass(displayScore)}`,
                      children: displayScore.toFixed(1)
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `text-xs font-medium mt-0.5 ${scoreColorClass(displayScore)}`,
                      children: scoreLabel(displayScore)
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(StarDisplay, { score: displayScore }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "out of 5.0" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-border bg-muted/20 px-3 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-muted-foreground mb-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 13 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs", children: "Issues Closed" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-display font-semibold text-foreground", children: totalClosed })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-border bg-muted/20 px-3 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-muted-foreground mb-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 13 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs", children: "Avg Days to Close" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-display font-semibold text-foreground", children: [
                avgDays.toFixed(1),
                "d"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "AI Score: ",
            aiScore.toFixed(2),
            " / 5.0"
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-dashed border-border py-8 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Award,
            {
              size: 28,
              className: "mx-auto text-muted-foreground mb-2"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: "No rating yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Close more issues to build your performance rating" })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "bg-card border-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base flex items-center gap-2 font-display", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(User, { size: 18, className: "text-primary" }),
          "Admin Rating"
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: adminRating != null ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `inline-flex flex-col items-center rounded-xl border px-4 py-2.5 ${scoreBgClass(adminRating)}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `text-2xl font-display font-bold ${scoreColorClass(adminRating)}`,
                      children: adminRating
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `text-xs font-medium ${scoreColorClass(adminRating)}`,
                      children: "/ 5"
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(StarDisplay, { score: adminRating })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Manually set by Admin — overrides AI score for display." })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-dashed border-border py-8 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Star,
            {
              size: 24,
              className: "mx-auto text-muted-foreground mb-2"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground font-medium", children: "No admin rating yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Your supervisor will rate your performance" })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base flex items-center gap-2 font-display", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { size: 16, className: "text-primary" }),
        "Closure History",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-normal ml-1", children: "(click a row to see work details)" }),
        issueList.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Badge,
          {
            variant: "secondary",
            className: "ml-auto text-xs font-normal",
            children: [
              issueList.length,
              " records"
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-0", children: issueList.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "text-center py-12 text-muted-foreground",
          "data-ocid": "tech-profile-no-history",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { size: 32, className: "mx-auto mb-2 opacity-40" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: "No closed issues yet" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs mt-1", children: "Your completed work will appear here once admin approves" })
          ]
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "border-b border-border bg-muted/30", children: [
          "Issue ID",
          "Flag",
          "Description",
          "Vehicle",
          "Route",
          "Closed Date",
          "Days",
          "Cost",
          "Part Numbers"
        ].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "th",
          {
            className: "px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap",
            children: h
          },
          h
        )) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: issueList.map((entry) => /* @__PURE__ */ jsxRuntimeExports.jsx(ClosureRow, { entry }, entry.ticketId.toString())) })
      ] }) }) })
    ] })
  ] });
}
export {
  TechnicianProfile as default
};
