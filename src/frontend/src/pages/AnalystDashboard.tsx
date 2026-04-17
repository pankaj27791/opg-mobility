import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  Camera,
  Car,
  ChevronRight,
  ExternalLink,
  Route,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IssueFlag } from "../backend";
import type { TestRecord } from "../backend";
import { PhotoGallery } from "../components/PhotoGallery";
import {
  useDailyRunKm,
  useOverallTotalKm,
  useRecordsByIssueFlag,
  useRoutes,
  useTestRecords,
  useVehicleModels,
} from "../hooks/useBackend";

// ─── Palette ──────────────────────────────────────────────────────────────────
const BLUE = "oklch(0.45 0.15 230)";
const TEAL = "oklch(0.60 0.18 200)";
const AMBER = "#d97706";
const ROSE = "#dc2626";
const VIOLET = "#7c3aed";
const ORANGE = "#ea580c";
const LIME = "#65a30d";

const ISSUE_COLORS: Record<string, string> = {
  [IssueFlag.Safety]: ROSE,
  [IssueFlag.Electrical]: TEAL,
  [IssueFlag.Mechanical]: AMBER,
  [IssueFlag.Software]: VIOLET,
  [IssueFlag.Performance]: LIME,
  [IssueFlag.Other]: ORANGE,
};

const ISSUE_FLAG_HEADER: Record<string, string> = {
  Safety: "bg-red-50 border-red-200",
  Electrical: "bg-amber-50 border-amber-200",
  Mechanical: "bg-orange-50 border-orange-200",
  Software: "bg-blue-50 border-blue-200",
  Performance: "bg-primary/5 border-primary/20",
  Other: "bg-muted border-border",
};

const ISSUE_FLAG_TEXT: Record<string, string> = {
  Safety: "text-red-700",
  Electrical: "text-amber-700",
  Mechanical: "text-orange-700",
  Software: "text-blue-700",
  Performance: "text-primary",
  Other: "text-muted-foreground",
};

const ISSUE_FLAG_DOT: Record<string, string> = {
  Safety: "bg-red-600",
  Electrical: "bg-amber-500",
  Mechanical: "bg-orange-500",
  Software: "bg-blue-600",
  Performance: "bg-primary",
  Other: "bg-muted-foreground",
};

const ISSUE_FLAG_COLOR: Record<string, string> = {
  Safety: "text-red-600 bg-red-50 border-red-200",
  Electrical: "text-amber-600 bg-amber-50 border-amber-200",
  Mechanical: "text-orange-600 bg-orange-50 border-orange-200",
  Software: "text-blue-600 bg-blue-50 border-blue-200",
  Performance: "text-primary bg-primary/8 border-primary/25",
  Other: "text-muted-foreground bg-muted border-border",
};

const ISSUE_FLAG_ICON: Record<string, string> = {
  Safety: "🔴",
  Electrical: "⚡",
  Mechanical: "🔧",
  Software: "💻",
  Performance: "📊",
  Other: "⚠️",
};

const CHART_GRID = "oklch(0.88 0 0)";
const CHART_TICK = "oklch(0.45 0 0)";

const TOOLTIP_STYLE = {
  backgroundColor: "oklch(1 0 0)",
  border: "1px solid oklch(0.88 0 0)",
  borderRadius: "8px",
  color: "oklch(0.145 0 0)",
  fontSize: "12px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns ride date in milliseconds (JS Date-compatible).
 *
 * dateOfRide is set by the frontend as Date.getTime() (milliseconds).
 * timestamp is set by the IC backend in nanoseconds.
 * We detect which unit is used: values > 1e15 are nanoseconds, else milliseconds.
 */
function getRideDate(record: {
  dateOfRide?: bigint;
  timestamp: bigint;
}): number {
  if (record.dateOfRide != null) {
    const raw = Number(record.dateOfRide);
    return raw > 1e15 ? raw / 1_000_000 : raw;
  }
  return Number(record.timestamp) / 1_000_000;
}

function tsToDate(record: { dateOfRide?: bigint; timestamp: bigint }): string {
  return new Date(getRideDate(record)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function issueFlagName(flag: unknown): string {
  if (typeof flag === "string") return flag;
  if (flag && typeof flag === "object") {
    const keys = Object.keys(flag as object);
    if (keys.length > 0) return keys[0];
  }
  return String(flag);
}

function formatTestingMode(mode?: {
  __kind__: string;
  Other?: string;
}): string {
  if (!mode) return "—";
  if (mode.__kind__ === "Other") return mode.Other || "Other";
  return mode.__kind__;
}

function formatTestPurpose(purpose?: {
  __kind__: string;
  Others?: string;
}): string {
  if (!purpose) return "—";
  if (purpose.__kind__ === "Others") return purpose.Others || "Others";
  if (purpose.__kind__ === "ComponentTest") return "Component Test";
  return purpose.__kind__;
}

function deriveChartData(records: TestRecord[]) {
  const recent = records.slice(-20);

  const rangeData = recent.map((r, i) => ({
    name: `#${i + 1}`,
    range: Math.max(0, r.rangeStopKm - r.rangeStartKm),
  }));

  const speedData = recent.map((r, i) => ({
    name: `#${i + 1}`,
    avgSpeed: r.avgSpeedKmh,
    topSpeed: r.topSpeedKmh,
  }));

  // Avg Used SOC% per session bucket (start - stop)
  const socBuckets: Record<string, number> = {
    "0–20%": 0,
    "21–40%": 0,
    "41–60%": 0,
    "61–80%": 0,
    "81–100%": 0,
  };
  for (const r of records) {
    const used =
      r.startSoc != null && r.stopSoc != null
        ? Math.max(0, r.startSoc - r.stopSoc)
        : (r.startSoc ?? 0);
    if (used <= 20) socBuckets["0–20%"]++;
    else if (used <= 40) socBuckets["21–40%"]++;
    else if (used <= 60) socBuckets["41–60%"]++;
    else if (used <= 80) socBuckets["61–80%"]++;
    else socBuckets["81–100%"]++;
  }
  const socData = Object.entries(socBuckets).map(([name, count]) => ({
    name,
    count,
  }));

  const issueCounts: Record<string, number> = {};
  for (const r of records) {
    for (const issue of r.issues) {
      issueCounts[issueFlagName(issue.flag)] =
        (issueCounts[issueFlagName(issue.flag)] ?? 0) + 1;
    }
  }
  const issueData = Object.entries(issueCounts).map(([name, value]) => ({
    name,
    value,
  }));

  return { rangeData, speedData, socData, issueData };
}

function deriveTopIssues(records: TestRecord[]) {
  const counts: Record<
    string,
    { count: number; lastRecord: TestRecord; description: string }
  > = {};
  for (const r of records) {
    for (const issue of r.issues) {
      const key = issueFlagName(issue.flag);
      if (!counts[key]) {
        counts[key] = {
          count: 0,
          lastRecord: r,
          description: issue.description,
        };
      }
      counts[key].count++;
      counts[key].lastRecord = r;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([flag, data]) => ({ flag, ...data }));
}

// ─── RecordDetailModal ────────────────────────────────────────────────────────

function RecordDetailModal({
  record,
  onClose,
}: { record: TestRecord; onClose: () => void }) {
  const date = new Date(getRideDate(record));

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const fields: { label: string; value: React.ReactNode }[] = [
    {
      label: "Date of Ride",
      value: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
    },
    { label: "Rider", value: record.riderName },
    { label: "Vehicle Model", value: record.vehicleModelName },
    {
      label: "Route",
      value: record.customRoute
        ? `${record.routeName} (Custom: ${record.customRoute})`
        : record.routeName,
    },
    {
      label: "Range",
      value: `${record.rangeStartKm} km → ${record.rangeStopKm} km (${(record.rangeStopKm - record.rangeStartKm).toFixed(1)} km)`,
    },
    {
      label: "Start SOC",
      value: record.startSoc != null ? `${record.startSoc}%` : "—",
    },
    {
      label: "Stop SOC",
      value: record.stopSoc != null ? `${record.stopSoc}%` : "—",
    },
    {
      label: "Used SOC",
      value:
        record.startSoc != null && record.stopSoc != null
          ? `${(record.startSoc - record.stopSoc).toFixed(1)}%`
          : "—",
    },
    { label: "Top Speed", value: `${record.topSpeedKmh} km/h` },
    { label: "Avg Speed", value: `${record.avgSpeedKmh} km/h` },
    {
      label: "Testing Mode",
      value: formatTestingMode(
        record.testingMode as { __kind__: string; Other?: string } | undefined,
      ),
    },
    {
      label: "Rider Weight",
      value: record.riderWeight != null ? `${record.riderWeight} kg` : "—",
    },
    {
      label: "Co-rider Weight",
      value: record.coRiderWeight != null ? `${record.coRiderWeight} kg` : "—",
    },
    {
      label: "Test Purpose",
      value: formatTestPurpose(
        record.testPurpose as { __kind__: string; Others?: string } | undefined,
      ),
    },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Enter" && onClose()}
        role="button"
        tabIndex={-1}
        aria-label="Close details"
      />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-background border border-border shadow-xl">
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-display font-bold text-foreground">
              Test Session Details
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {record.vehicleModelName} · {record.routeName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-3 p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {fields.map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                  {label}
                </p>
                <p className="text-sm font-medium text-foreground">{value}</p>
              </div>
            ))}
          </div>

          {/* Issues */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
              Issues ({record.issues.length})
            </p>
            {record.issues.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No issues reported
              </p>
            ) : (
              <div className="space-y-1.5">
                {record.issues.map((issue, i) => (
                  <div
                    key={`${issueFlagName(issue.flag)}-${i}`}
                    className="flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/15 px-3 py-2"
                  >
                    <span className="text-destructive text-xs mt-0.5 shrink-0">
                      ⚠
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-destructive">
                        {issueFlagName(issue.flag)}
                      </span>
                      {issue.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 break-words">
                          {issue.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Photos */}
          {record.photoUrls && record.photoUrls.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                Photos ({record.photoUrls.length})
              </p>
              <PhotoGallery urls={record.photoUrls} maxVisible={8} />
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ─── IssueDetailModal ─────────────────────────────────────────────────────────

function IssueDetailModal({
  flagKey,
  totalCount,
  onClose,
}: {
  flagKey: string;
  totalCount: number;
  onClose: () => void;
}) {
  const { data: records = [], isLoading } = useRecordsByIssueFlag(flagKey);
  const [expandedRecord, setExpandedRecord] = useState<TestRecord | null>(null);

  const sorted = [...records].sort((a, b) => getRideDate(b) - getRideDate(a));

  const dates = sorted.map((r) => getRideDate(r));
  const firstDate = dates.length > 0 ? Math.min(...dates) : null;
  const latestDate = dates.length > 0 ? Math.max(...dates) : null;
  const uniqueRiders = new Set(sorted.map((r) => r.riderName)).size;
  const uniqueVehicles = new Set(sorted.map((r) => r.vehicleModelName)).size;

  const headerColor = ISSUE_FLAG_HEADER[flagKey] ?? "bg-muted border-border";
  const textColor = ISSUE_FLAG_TEXT[flagKey] ?? "text-muted-foreground";
  const dotColor = ISSUE_FLAG_DOT[flagKey] ?? "bg-muted-foreground";

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (expandedRecord) setExpandedRecord(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, expandedRecord]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
      data-ocid="analyst-issue-detail-modal"
    >
      <div
        className="fixed inset-0 bg-black/55"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Enter" && onClose()}
        role="button"
        tabIndex={-1}
        aria-label="Close issue detail"
      />
      <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-background border border-border shadow-2xl my-4">
        {/* Header */}
        <div className={`rounded-t-2xl border-b px-5 py-5 ${headerColor}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${dotColor} text-white text-xl`}
              >
                {ISSUE_FLAG_ICON[flagKey] ?? "⚠️"}
              </div>
              <div className="min-w-0">
                <h2
                  className={`text-xl font-display font-bold ${textColor} leading-tight`}
                >
                  {flagKey} Issues — Drill-Down
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Detailed breakdown of all reported {flagKey.toLowerCase()}{" "}
                  issues
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 p-2 rounded-lg hover:bg-black/10 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className={`text-4xl font-display font-bold ${textColor}`}>
              {totalCount}
            </span>
            <span className="text-sm text-muted-foreground font-medium">
              total occurrences across {sorted.length} test session
              {sorted.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Summary cards */}
        {!isLoading && sorted.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-5 py-4 border-b border-border bg-muted/30">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Calendar size={13} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  First Seen
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {firstDate
                  ? new Date(firstDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Calendar size={13} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  Latest
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {latestDate
                  ? new Date(latestDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Users size={13} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  Riders
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {uniqueRiders}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Car size={13} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  Vehicles
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {uniqueVehicles}
              </p>
            </div>
          </div>
        )}

        {/* Records list */}
        <div className="max-h-[55vh] overflow-y-auto">
          {isLoading ? (
            <div className="p-5 space-y-3">
              {["a", "b", "c"].map((k) => (
                <Skeleton key={k} className="h-20 rounded-lg" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Zap size={32} className="text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-muted-foreground">
                No records found for this issue
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {sorted.map((record, idx) => {
                const matchingIssues = record.issues.filter(
                  (iss) => issueFlagName(iss.flag) === flagKey,
                );
                const rideDate = new Date(getRideDate(record));

                return (
                  <div
                    key={record.id.toString()}
                    className="px-5 py-4 hover:bg-muted/25 transition-colors"
                    data-ocid={`analyst-issue-record-row-${idx}`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {record.riderName}
                            <span className="text-muted-foreground font-normal ml-1.5">
                              ·
                            </span>
                            <span className="text-muted-foreground font-normal ml-1.5">
                              {record.vehicleModelName}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {rideDate.toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                            <span className="mx-1.5">·</span>
                            {record.routeName}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedRecord(record)}
                        className="shrink-0 flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors px-2 py-1 rounded-md hover:bg-primary/8"
                        data-ocid={`analyst-issue-record-detail-${idx}`}
                        title="View full record"
                      >
                        <ExternalLink size={12} />
                        <span className="hidden sm:inline">Full Details</span>
                      </button>
                    </div>

                    <div className="space-y-1.5 mb-3">
                      {matchingIssues.map((iss) => (
                        <div
                          key={iss.description ?? issueFlagName(iss.flag)}
                          className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${ISSUE_FLAG_COLOR[flagKey] ?? "text-muted-foreground bg-muted border-border"}`}
                        >
                          <span className="mt-0.5 shrink-0">⚠</span>
                          <span className="break-words">
                            {iss.description || `${flagKey} issue reported`}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                        <Route size={10} />
                        {(record.rangeStopKm - record.rangeStartKm).toFixed(1)}{" "}
                        km
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                        <TrendingUp size={10} />↑{record.topSpeedKmh} / ~
                        {record.avgSpeedKmh} km/h
                      </span>
                      {record.testingMode && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                          {formatTestingMode(
                            record.testingMode as {
                              __kind__: string;
                              Other?: string;
                            },
                          )}{" "}
                          mode
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                        {record.issues.length} issue
                        {record.issues.length !== 1 ? "s" : ""} total
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-muted/20 rounded-b-2xl">
          <p className="text-xs text-muted-foreground">
            Showing {sorted.length} session{sorted.length !== 1 ? "s" : ""} ·
            sorted newest first
          </p>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      {expandedRecord && (
        <RecordDetailModal
          record={expandedRecord}
          onClose={() => setExpandedRecord(null)}
        />
      )}
    </div>,
    document.body,
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  color,
  delay,
}: {
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="border-border bg-card hover:border-primary/30 transition-smooth">
        <CardContent className="p-5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className="text-3xl font-display font-bold" style={{ color }}>
            {value}
          </p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ChartCard({
  title,
  children,
  delay,
}: {
  title: string;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay }}
    >
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </motion.div>
  );
}

function TopIssuesPanel({
  records,
  onIssueClick,
}: {
  records: TestRecord[];
  onIssueClick: (flag: string, count: number) => void;
}) {
  const topIssues = deriveTopIssues(records);

  if (topIssues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-muted-foreground text-sm gap-2">
        <span className="text-2xl">✅</span>
        <span>No issues recorded yet</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground pb-1">
        Click any issue to see full drill-down with all records, dates, and
        riders
      </p>
      {topIssues.map((issue, i) => (
        <motion.button
          key={issue.flag}
          type="button"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 * i }}
          onClick={() => onIssueClick(issue.flag, issue.count)}
          className={`w-full flex items-center gap-3 rounded-lg border px-4 py-3 transition-all hover:shadow-md hover:scale-[1.01] active:scale-[0.99] cursor-pointer text-left ${i === 0 ? "border-destructive/30 bg-red-100/60 hover:bg-red-100" : "border-border bg-card hover:bg-muted/40"}`}
          data-ocid={`analyst-issue-row-${i}`}
          aria-label={`View details for ${issue.flag} issues`}
        >
          <span className="text-base font-bold text-destructive w-5 shrink-0">
            #{i + 1}
          </span>
          <span className="text-base shrink-0">
            {ISSUE_FLAG_ICON[issue.flag] ?? "⚠️"}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold truncate text-foreground">
                {issue.flag}
              </span>
              <Badge
                variant="outline"
                className="text-xs shrink-0"
                style={{
                  borderColor: ISSUE_COLORS[issue.flag],
                  color: ISSUE_COLORS[issue.flag],
                }}
              >
                {issue.count}×
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {issue.description || issue.lastRecord.vehicleModelName}
            </p>
          </div>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {tsToDate(issue.lastRecord)}
          </span>
          <ChevronRight size={14} className="text-muted-foreground shrink-0" />
        </motion.button>
      ))}
    </div>
  );
}

function RecentActivity({
  records,
  onPhotoClick,
}: {
  records: TestRecord[];
  onPhotoClick: (urls: string[]) => void;
}) {
  const recent = records.slice(-6).reverse();
  if (recent.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-6">
        No records yet
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {recent.map((r) => {
        const hasPhotos = r.photoUrls && r.photoUrls.length > 0;
        return (
          <div
            key={r.id.toString()}
            className="flex items-center gap-3 text-sm"
          >
            <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
            <span className="flex-1 min-w-0 truncate">
              <span className="font-medium text-foreground">
                {r.vehicleModelName}
              </span>
              <span className="text-muted-foreground">
                {" "}
                — {r.riderName} — {r.routeName}
              </span>
            </span>
            {hasPhotos && (
              <button
                type="button"
                onClick={() => onPhotoClick(r.photoUrls)}
                className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors bg-primary/8 hover:bg-primary/15 px-2 py-0.5 rounded-md shrink-0"
                aria-label={`View ${r.photoUrls.length} photos`}
                data-ocid={`recent-photo-badge-${r.id}`}
              >
                <Camera size={10} />
                <span>{r.photoUrls.length}</span>
              </button>
            )}
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {tsToDate(r)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── PhotoGalleryModal — inline portal wrapper ────────────────────────────────

function PhotoGalleryModal({
  urls,
  onClose,
}: { urls: string[]; onClose: () => void }) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Enter" && onClose()}
        role="button"
        tabIndex={-1}
        aria-label="Close photos"
      />
      <div className="relative z-10 w-full max-w-md rounded-xl bg-background border border-border shadow-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-foreground">
            Photos ({urls.length})
          </p>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <PhotoGallery urls={urls} maxVisible={12} />
      </div>
    </div>,
    document.body,
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function AnalystDashboard() {
  const { data: records = [], isLoading: loadingRecords } = useTestRecords();
  const { data: models = [], isLoading: loadingModels } = useVehicleModels();
  const { data: routes = [], isLoading: loadingRoutes } = useRoutes();
  const { data: dailyRunKmBackend = 0 } = useDailyRunKm();
  const { data: overallTotalKmBackend = 0 } = useOverallTotalKm();

  const [selectedIssue, setSelectedIssue] = useState<{
    flag: string;
    count: number;
  } | null>(null);
  const [galleryUrls, setGalleryUrls] = useState<string[] | null>(null);

  const isLoading = loadingRecords || loadingModels || loadingRoutes;
  const uniqueRiders = new Set(records.map((r) => r.riderName)).size;
  const { rangeData, speedData, socData, issueData } = deriveChartData(records);

  // Daily & overall KM: prefer direct backend values; fall back to client-side if backend returns 0 but records exist
  const dailyRunKm =
    dailyRunKmBackend > 0
      ? dailyRunKmBackend
      : (() => {
          const todayStart = (() => {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            return d.getTime();
          })();
          const todayEnd = todayStart + 86_400_000;
          return records.reduce((sum, r) => {
            const rideMs = getRideDate(r);
            if (rideMs >= todayStart && rideMs < todayEnd)
              return sum + Math.max(0, r.rangeStopKm - r.rangeStartKm);
            return sum;
          }, 0);
        })();

  const overallTotalKm =
    overallTotalKmBackend > 0
      ? overallTotalKmBackend
      : records.reduce(
          (sum, r) => sum + Math.max(0, r.rangeStopKm - r.rangeStartKm),
          0,
        );

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-ocid="analyst-dashboard-loading">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2].map((k) => (
            <Skeleton key={k} className="h-28 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <Skeleton key={k} className="h-28 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((k) => (
            <Skeleton key={k} className="h-64 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-ocid="analyst-dashboard">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1 className="text-2xl font-display font-bold text-foreground">
          Analyst Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          EV fleet test analytics — read-only view
        </p>
      </motion.div>

      {/* KM Highlight Cards — always visible */}
      <div className="grid grid-cols-2 gap-4" data-ocid="analyst-km-cards">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0 }}
        >
          <Card
            className="border-2 border-primary/30 bg-primary/5"
            data-ocid="analyst-stat-daily-km"
          >
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-primary/70 uppercase tracking-wider font-semibold mb-1">
                    Daily Run KM
                  </p>
                  <p className="text-3xl font-display font-bold text-primary">
                    {dailyRunKm.toFixed(1)}
                    <span className="text-lg font-medium ml-1">km</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total KM driven today
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Route size={20} />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <Card
            className="border-2 border-primary/20 bg-primary/3"
            data-ocid="analyst-stat-overall-km"
          >
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-primary/70 uppercase tracking-wider font-semibold mb-1">
                    Overall Total KM
                  </p>
                  <p className="text-3xl font-display font-bold text-foreground">
                    {overallTotalKm.toFixed(1)}
                    <span className="text-lg font-medium ml-1 text-muted-foreground">
                      km
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cumulative across all records
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/8 text-primary">
                  <TrendingUp size={20} />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Summary stats */}
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
        data-ocid="analyst-stats"
      >
        <StatCard
          label="Total Tests"
          value={records.length}
          sub="all time"
          color={BLUE}
          delay={0.1}
        />
        <StatCard
          label="Vehicle Models"
          value={models.length}
          sub="registered"
          color={TEAL}
          delay={0.15}
        />
        <StatCard
          label="Routes"
          value={routes.length}
          sub="configured"
          color={AMBER}
          delay={0.2}
        />
        <StatCard
          label="Unique Riders"
          value={uniqueRiders}
          sub="participated"
          color={VIOLET}
          delay={0.25}
        />
      </div>

      {/* Top 5 Issues + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card
            className="border-destructive/30 bg-red-50"
            data-ocid="top-issues-panel"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span className="text-destructive">⚠</span>
                <span className="text-destructive">
                  Top 5 Issues / Problems
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TopIssuesPanel
                records={records}
                onIssueClick={(flag, count) =>
                  setSelectedIssue({ flag, count })
                }
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <Card className="border-border bg-card" data-ocid="recent-activity">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-foreground">
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Empty-state notice — only shown here in the records/activity section */}
              {records.length === 0 && (
                <div
                  className="rounded-xl border-2 border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3 mb-3"
                  data-ocid="analyst-no-records-notice"
                >
                  <Zap size={18} className="text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800">
                      No test records yet
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      Charts and stats will appear here once Riders or Admins
                      start adding test records. Contact your Admin to get
                      started.
                    </p>
                  </div>
                </div>
              )}
              <RecentActivity
                records={records}
                onPhotoClick={(urls) => setGalleryUrls(urls)}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Issue Frequency Bar */}
      <ChartCard title="Issue Type Frequency" delay={0.1}>
        {issueData.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
            No issue data
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[340px]">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={issueData}
                  margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: CHART_TICK, fontSize: 11 }}
                  />
                  <YAxis
                    tick={{ fill: CHART_TICK, fontSize: 11 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ fill: "oklch(0.92 0 0 / 0.5)" }}
                  />
                  <Bar dataKey="value" name="Count" radius={[4, 4, 0, 0]}>
                    {issueData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={ISSUE_COLORS[entry.name] ?? ORANGE}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </ChartCard>

      {/* Range + Speed charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Range Achieved per Test (km)" delay={0.15}>
          {rangeData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
              No data yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[280px]">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart
                    data={rangeData}
                    margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: CHART_TICK, fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: CHART_TICK, fontSize: 11 }}
                      unit=" km"
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Line
                      type="monotone"
                      dataKey="range"
                      name="Range (km)"
                      stroke={TEAL}
                      strokeWidth={2}
                      dot={{ fill: TEAL, r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Speed Trends — Top vs Avg (km/h)" delay={0.2}>
          {speedData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
              No data yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[280px]">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart
                    data={speedData}
                    margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: CHART_TICK, fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: CHART_TICK, fontSize: 11 }}
                      unit=" km/h"
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend
                      wrapperStyle={{ fontSize: "11px", color: CHART_TICK }}
                    />
                    <Line
                      type="monotone"
                      dataKey="avgSpeed"
                      name="Avg Speed"
                      stroke={LIME}
                      strokeWidth={2}
                      dot={{ fill: LIME, r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="topSpeed"
                      name="Top Speed"
                      stroke={BLUE}
                      strokeWidth={2}
                      strokeDasharray="5 3"
                      dot={{ fill: BLUE, r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Avg Used SOC Distribution + Issue Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Avg Used SOC % Distribution" delay={0.25}>
          {socData.every((d) => d.count === 0) ? (
            <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
              No data yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[280px]">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={socData}
                    margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: CHART_TICK, fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: CHART_TICK, fontSize: 11 }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      cursor={{ fill: "oklch(0.92 0 0 / 0.5)" }}
                    />
                    <Bar
                      dataKey="count"
                      name="Tests"
                      fill={BLUE}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Issue Category Breakdown" delay={0.3}>
          {issueData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
              No issues recorded
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[280px]">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={issueData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {issueData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={ISSUE_COLORS[entry.name] ?? ORANGE}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend
                      wrapperStyle={{ fontSize: "11px", color: CHART_TICK }}
                      formatter={(value) => (
                        <span style={{ color: "oklch(0.145 0 0)" }}>
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Modals */}
      {selectedIssue && (
        <IssueDetailModal
          flagKey={selectedIssue.flag}
          totalCount={selectedIssue.count}
          onClose={() => setSelectedIssue(null)}
        />
      )}

      {galleryUrls && (
        <PhotoGalleryModal
          urls={galleryUrls}
          onClose={() => setGalleryUrls(null)}
        />
      )}
    </div>
  );
}
