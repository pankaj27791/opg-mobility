import { g as useTestRecords, b as useVehicleModels, d as useRoutes, W as useIssueTickets, r as reactExports, j as jsxRuntimeExports, S as Skeleton, L as Label, I as Input, p as reactDomExports, X, B as Button, R as IssueFlag, a0 as IssueStatus } from "./index-Bntxmx2y.js";
import { B as Badge } from "./badge-qZnNy2dt.js";
import { C as Card, a as CardHeader, b as CardTitle, d as CardContent } from "./card-Bodk1U_i.js";
import { S as Select, b as SelectTrigger, c as SelectValue, d as SelectContent, e as SelectItem } from "./select-CfQ66wQQ.js";
import { P as PhotoGallery } from "./PhotoGallery-BrFeGiHF.js";
import { m as motion } from "./proxy-CTW5bbtP.js";
import { C as Camera } from "./camera-CEgHkWnw.js";
import "./index-BkboIgcH.js";
import "./chevron-down-B498bwef.js";
const ISSUE_BADGE = {
  [IssueFlag.Safety]: "text-red-600 border-red-300 bg-red-50",
  [IssueFlag.Electrical]: "text-cyan-700 border-cyan-300 bg-cyan-50",
  [IssueFlag.Mechanical]: "text-amber-700 border-amber-300 bg-amber-50",
  [IssueFlag.Software]: "text-violet-700 border-violet-300 bg-violet-50",
  [IssueFlag.Performance]: "text-lime-700 border-lime-300 bg-lime-50",
  [IssueFlag.Other]: "text-orange-700 border-orange-300 bg-orange-50"
};
function getRideDateMs(record) {
  if (record.dateOfRide != null) {
    const raw = Number(record.dateOfRide);
    return raw > 1e15 ? raw / 1e6 : raw;
  }
  return Number(record.timestamp) / 1e6;
}
function tsToDate(record) {
  return new Date(getRideDateMs(record)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
function tsToISO(record) {
  const d = new Date(getRideDateMs(record));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function socColor(soc) {
  if (soc == null) return "#94a3b8";
  if (soc >= 60) return "#65a30d";
  if (soc >= 30) return "#d97706";
  return "#dc2626";
}
function rangeColor(km) {
  if (km >= 50) return "#65a30d";
  if (km >= 25) return "#d97706";
  return "#dc2626";
}
function formatSoc(val) {
  return val != null ? `${val}%` : "—";
}
function issueFlagName(flag) {
  if (typeof flag === "string") return flag;
  if (flag && typeof flag === "object") {
    const keys = Object.keys(flag);
    if (keys.length > 0) return keys[0];
  }
  return String(flag);
}
function formatTestingMode(mode) {
  if (!mode) return "—";
  if (mode.__kind__ === "Other") return mode.Other || "Other";
  return mode.__kind__;
}
function formatTestPurpose(purpose) {
  if (!purpose) return "—";
  if (purpose.__kind__ === "Others") return purpose.Others || "Others";
  if (purpose.__kind__ === "ComponentTest") return "Component Test";
  return purpose.__kind__;
}
function RecordDetailModal({
  record,
  onClose
}) {
  const date = new Date(getRideDateMs(record));
  reactExports.useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  const fields = [
    {
      label: "Date of Ride",
      value: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      })
    },
    { label: "Rider", value: record.riderName },
    { label: "Vehicle Model", value: record.vehicleModelName },
    {
      label: "Route",
      value: record.customRoute ? `${record.routeName} (Custom: ${record.customRoute})` : record.routeName
    },
    {
      label: "Range",
      value: `${record.rangeStartKm} km → ${record.rangeStopKm} km (${(record.rangeStopKm - record.rangeStartKm).toFixed(1)} km)`
    },
    {
      label: "Start SOC",
      value: record.startSoc != null ? `${record.startSoc}%` : "—"
    },
    {
      label: "Stop SOC",
      value: record.stopSoc != null ? `${record.stopSoc}%` : "—"
    },
    {
      label: "Used SOC",
      value: record.startSoc != null && record.stopSoc != null ? `${(record.startSoc - record.stopSoc).toFixed(1)}%` : "—"
    },
    { label: "Top Speed", value: `${record.topSpeedKmh} km/h` },
    { label: "Avg Speed", value: `${record.avgSpeedKmh} km/h` },
    {
      label: "Testing Mode",
      value: formatTestingMode(
        record.testingMode
      )
    },
    {
      label: "Rider Weight",
      value: record.riderWeight != null ? `${record.riderWeight} kg` : "—"
    },
    {
      label: "Co-rider Weight",
      value: record.coRiderWeight != null ? `${record.coRiderWeight} kg` : "—"
    },
    {
      label: "Test Purpose",
      value: formatTestPurpose(
        record.testPurpose
      )
    }
  ];
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "fixed inset-0 z-[9999] flex items-center justify-center p-4",
        "data-ocid": "analyst-record-detail-modal",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "absolute inset-0 bg-black/50",
              onClick: onClose,
              onKeyDown: (e) => e.key === "Enter" && onClose(),
              role: "button",
              tabIndex: -1,
              "aria-label": "Close details"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-background border border-border shadow-xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-display font-bold text-foreground", children: "Test Session Details" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mt-0.5", children: [
                  record.vehicleModelName,
                  " · ",
                  record.routeName
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "ml-3 p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors",
                  "aria-label": "Close details",
                  "data-ocid": "close-analyst-record-detail",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 18 })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3", children: fields.map(({ label, value }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground uppercase tracking-wide mb-0.5", children: label }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: value })
              ] }, label)) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground uppercase tracking-wide mb-2", children: [
                  "Issues (",
                  record.issues.length,
                  ")"
                ] }),
                record.issues.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-sm text-muted-foreground", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-green-600", children: "✓" }),
                  " No issues reported"
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1.5", children: record.issues.map((issue, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    className: "flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/15 px-3 py-2",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-destructive text-xs mt-0.5 shrink-0", children: "⚠" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold text-destructive", children: issueFlagName(issue.flag) }),
                        issue.description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5 break-words", children: issue.description })
                      ] })
                    ]
                  },
                  `issue-${issueFlagName(issue.flag)}-${i}`
                )) })
              ] }),
              record.photoUrls && record.photoUrls.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground uppercase tracking-wide mb-2", children: [
                  "Photos (",
                  record.photoUrls.length,
                  ")"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(PhotoGallery, { urls: record.photoUrls, maxVisible: 8 })
              ] })
            ] })
          ] })
        ]
      }
    ),
    document.body
  );
}
function FilterPanel({
  filters,
  modelOptions,
  routeOptions,
  onChange,
  totalShown,
  totalAll
}) {
  function set(key, value) {
    onChange({ ...filters, [key]: value });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border bg-card", "data-ocid": "analyst-filter-panel", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-sm font-semibold text-foreground flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Filter Records" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-normal text-muted-foreground", children: [
        "Showing ",
        totalShown,
        " of ",
        totalAll
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Date From" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            type: "date",
            value: filters.dateFrom,
            onChange: (e) => set("dateFrom", e.target.value),
            className: "bg-background border-input text-foreground text-sm h-10",
            "data-ocid": "filter-date-from"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Date To" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            type: "date",
            value: filters.dateTo,
            onChange: (e) => set("dateTo", e.target.value),
            className: "bg-background border-input text-foreground text-sm h-10",
            "data-ocid": "filter-date-to"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Vehicle Model" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Select,
          {
            value: filters.modelId,
            onValueChange: (v) => set("modelId", v),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                SelectTrigger,
                {
                  className: "bg-background border-input text-sm h-10",
                  "data-ocid": "filter-model",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "All models" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All models" }),
                modelOptions.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: m.id, children: m.name }, m.id))
              ] })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Route" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Select,
          {
            value: filters.routeId,
            onValueChange: (v) => set("routeId", v),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                SelectTrigger,
                {
                  className: "bg-background border-input text-sm h-10",
                  "data-ocid": "filter-route",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "All routes" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All routes" }),
                routeOptions.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: r.id, children: r.name }, r.id))
              ] })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Rider Name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            type: "text",
            placeholder: "Search rider…",
            value: filters.rider,
            onChange: (e) => set("rider", e.target.value),
            className: "bg-background border-input text-foreground text-sm h-10",
            "data-ocid": "filter-rider"
          }
        )
      ] })
    ] }) })
  ] });
}
function formatClosedDate(ts) {
  const ms = Number(ts) > 1e15 ? Number(ts) / 1e6 : Number(ts);
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
function IssueStatusBadge({ ticket }) {
  if (!ticket || ticket.status === IssueStatus.Open || ticket.status === IssueStatus.InProgress) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center rounded-full border border-orange-300 bg-orange-50 px-1.5 py-0 text-[10px] font-medium text-orange-700", children: "Open" });
  }
  if (ticket.status === IssueStatus.PendingApproval) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center rounded-full border border-yellow-300 bg-yellow-50 px-1.5 py-0 text-[10px] font-medium text-yellow-700", children: "Pending" });
  }
  if (ticket.status === IssueStatus.Closed) {
    const dateStr = ticket.closedAt ? formatClosedDate(ticket.closedAt) : "";
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center rounded-full border border-green-300 bg-green-50 px-1.5 py-0 text-[10px] font-medium text-green-700", children: [
      "Closed",
      dateStr ? ` ${dateStr}` : ""
    ] });
  }
  if (ticket.status === IssueStatus.Rejected) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center rounded-full border border-red-300 bg-red-50 px-1.5 py-0 text-[10px] font-medium text-red-700", children: "Rejected" });
  }
  return null;
}
function RecordRow({
  record,
  index,
  onRowClick,
  onPhotoClick,
  ticketsByRecordId
}) {
  const rangeAchieved = Math.max(0, record.rangeStopKm - record.rangeStartKm);
  const hasPhotos = record.photoUrls && record.photoUrls.length > 0;
  const recordTickets = (ticketsByRecordId == null ? void 0 : ticketsByRecordId.get(record.id.toString())) ?? [];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.tr,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.2, delay: Math.min(index * 0.02, 0.3) },
      className: "border-b border-border hover:bg-muted/30 transition-colors cursor-pointer",
      onClick: () => onRowClick(record),
      "data-ocid": `record-row-${record.id}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap", children: tsToDate(record) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm font-medium text-foreground whitespace-nowrap", children: record.vehicleModelName }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm text-muted-foreground whitespace-nowrap", children: record.routeName }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm text-foreground whitespace-nowrap", children: record.riderName }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-muted-foreground", children: record.rangeStartKm }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-muted-foreground", children: record.rangeStopKm }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-right tabular-nums whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "span",
          {
            className: "text-sm font-semibold",
            style: { color: rangeColor(rangeAchieved) },
            children: [
              rangeAchieved,
              " km"
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { color: socColor(record.startSoc) }, children: formatSoc(record.startSoc) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { color: socColor(record.stopSoc) }, children: formatSoc(record.stopSoc) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-foreground", children: [
          record.topSpeedKmh,
          " km/h"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-muted-foreground", children: [
          record.avgSpeedKmh,
          " km/h"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 text-center", children: hasPhotos ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: (e) => onPhotoClick(e, record.photoUrls),
            className: "inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors bg-primary/8 hover:bg-primary/15 px-2 py-1 rounded-md",
            "aria-label": `View ${record.photoUrls.length} photos`,
            "data-ocid": `analyst-photo-badge-${record.id}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Camera, { size: 11 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: record.photoUrls.length })
            ]
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "—" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1 min-w-[140px]", children: record.issues.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "—" }) : record.issues.map((issue, i) => {
          const flagName = issueFlagName(issue.flag);
          const ticket = recordTickets.find((t) => issueFlagName(t.flag) === flagName) ?? recordTickets[i];
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: "inline-flex flex-col gap-0.5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Badge,
                  {
                    variant: "outline",
                    className: `text-[10px] px-1.5 py-0 ${ISSUE_BADGE[flagName] ?? ""}`,
                    title: issue.description,
                    children: flagName
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(IssueStatusBadge, { ticket })
              ]
            },
            `${flagName}-issue-${record.id.toString()}-${i.toString()}`
          );
        }) }) })
      ]
    }
  );
}
function EmptyState({ filtered }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 13, className: "text-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
      className: "flex flex-col items-center gap-3",
      "data-ocid": "analyst-reports-empty",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-5xl", children: filtered ? "🔍" : "📋" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-foreground font-semibold", children: filtered ? "No matching records" : "No test records yet" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: filtered ? "Try adjusting your filter criteria" : "Records will appear here once riders submit tests" })
      ]
    }
  ) }) });
}
function AnalystReports() {
  const { data: records = [], isLoading: loadingRecords } = useTestRecords();
  const { data: models = [], isLoading: loadingModels } = useVehicleModels();
  const { data: routes = [], isLoading: loadingRoutes } = useRoutes();
  const { data: issueTickets = [] } = useIssueTickets();
  const isLoading = loadingRecords || loadingModels || loadingRoutes;
  const ticketsByRecordId = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const ticket of issueTickets) {
      const key = ticket.testRecordId.toString();
      const existing = map.get(key) ?? [];
      existing.push(ticket);
      map.set(key, existing);
    }
    return map;
  }, [issueTickets]);
  const [filters, setFilters] = reactExports.useState({
    dateFrom: "",
    dateTo: "",
    modelId: "all",
    routeId: "all",
    rider: ""
  });
  const [detailRecord, setDetailRecord] = reactExports.useState(null);
  const [galleryUrls, setGalleryUrls] = reactExports.useState(null);
  const modelOptions = reactExports.useMemo(
    () => models.map((m) => ({ id: m.id.toString(), name: m.name })),
    [models]
  );
  const routeOptions = reactExports.useMemo(
    () => routes.map((r) => ({ id: r.id.toString(), name: r.name })),
    [routes]
  );
  const filtered = reactExports.useMemo(() => {
    return records.filter((r) => {
      const dateStr = tsToISO(r);
      if (filters.dateFrom && dateStr < filters.dateFrom) return false;
      if (filters.dateTo && dateStr > filters.dateTo) return false;
      if (filters.modelId !== "all" && r.vehicleModelId.toString() !== filters.modelId)
        return false;
      if (filters.routeId !== "all" && r.routeId.toString() !== filters.routeId)
        return false;
      if (filters.rider && !r.riderName.toLowerCase().includes(filters.rider.toLowerCase()))
        return false;
      return true;
    });
  }, [records, filters]);
  const hasActiveFilter = filters.dateFrom !== "" || filters.dateTo !== "" || filters.modelId !== "all" || filters.routeId !== "all" || filters.rider !== "";
  function handleRowClick(record) {
    setDetailRecord(record);
  }
  function handlePhotoClick(e, urls) {
    e.stopPropagation();
    setGalleryUrls(urls);
  }
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", "data-ocid": "analyst-reports-loading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-8 w-56" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-32 rounded-lg" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-96 rounded-lg" })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 space-y-6", "data-ocid": "analyst-reports", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: -8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.35 },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Test Reports" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "View-only — click any row to see full session details" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FilterPanel,
      {
        filters,
        modelOptions,
        routeOptions,
        onChange: setFilters,
        totalShown: filtered.length,
        totalAll: records.length
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      motion.div,
      {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, delay: 0.1 },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Card,
          {
            className: "border-border bg-card overflow-hidden",
            "data-ocid": "analyst-reports-table",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "border-b border-border bg-muted/20 sticky top-0", children: [
                  { label: "Date", align: "left" },
                  { label: "Model", align: "left" },
                  { label: "Route", align: "left" },
                  { label: "Rider", align: "left" },
                  { label: "Start km", align: "right" },
                  { label: "Stop km", align: "right" },
                  { label: "Range", align: "right" },
                  { label: "Start SOC", align: "right" },
                  { label: "Stop SOC", align: "right" },
                  { label: "Top Speed", align: "right" },
                  { label: "Avg Speed", align: "right" },
                  { label: "Photos", align: "center" },
                  { label: "Issues", align: "left" }
                ].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "th",
                  {
                    className: `px-3 py-3 text-xs font-semibold text-foreground whitespace-nowrap ${h.align === "right" ? "text-right" : h.align === "center" ? "text-center" : "text-left"}`,
                    children: h.label
                  },
                  h.label
                )) }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { filtered: hasActiveFilter }) : filtered.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  RecordRow,
                  {
                    record: r,
                    index: i,
                    onRowClick: handleRowClick,
                    onPhotoClick: handlePhotoClick,
                    ticketsByRecordId
                  },
                  r.id.toString()
                )) })
              ] }) }),
              filtered.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 py-3 border-t border-border bg-muted/20 flex items-center justify-between", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
                  filtered.length,
                  " record",
                  filtered.length !== 1 ? "s" : "",
                  " ",
                  "displayed"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Click any row to view full details · View only" })
              ] })
            ]
          }
        )
      }
    ),
    detailRecord && /* @__PURE__ */ jsxRuntimeExports.jsx(
      RecordDetailModal,
      {
        record: detailRecord,
        onClose: () => setDetailRecord(null)
      }
    ),
    galleryUrls && /* @__PURE__ */ jsxRuntimeExports.jsx(
      PhotoGalleryModal,
      {
        urls: galleryUrls,
        onClose: () => setGalleryUrls(null)
      }
    )
  ] });
}
function PhotoGalleryModal({
  urls,
  onClose
}) {
  reactExports.useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "fixed inset-0 z-[99999] flex items-center justify-center p-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "absolute inset-0 bg-black/60",
          onClick: onClose,
          onKeyDown: (e) => e.key === "Enter" && onClose(),
          role: "button",
          tabIndex: -1,
          "aria-label": "Close photos"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full max-w-md rounded-xl bg-background border border-border shadow-xl p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold text-foreground", children: [
            "Photos (",
            urls.length,
            ")"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              variant: "ghost",
              size: "sm",
              onClick: onClose,
              className: "p-1.5 h-auto",
              "aria-label": "Close",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 18 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(PhotoGallery, { urls, maxVisible: 12 })
      ] })
    ] }),
    document.body
  );
}
export {
  AnalystReports as default
};
