import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Camera, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { IssueFlag, IssueStatus } from "../backend";
import type { IssueTicket } from "../backend";
import { PhotoGallery } from "../components/PhotoGallery";
import {
  useIssueTickets,
  useRoutes,
  useTestRecords,
  useVehicleModels,
} from "../hooks/useBackend";
import type { TestRecord } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ISSUE_BADGE: Record<string, string> = {
  [IssueFlag.Safety]: "text-red-600 border-red-300 bg-red-50",
  [IssueFlag.Electrical]: "text-cyan-700 border-cyan-300 bg-cyan-50",
  [IssueFlag.Mechanical]: "text-amber-700 border-amber-300 bg-amber-50",
  [IssueFlag.Software]: "text-violet-700 border-violet-300 bg-violet-50",
  [IssueFlag.Performance]: "text-lime-700 border-lime-300 bg-lime-50",
  [IssueFlag.Other]: "text-orange-700 border-orange-300 bg-orange-50",
};

/**
 * Returns ride date in milliseconds (JS Date-compatible).
 *
 * dateOfRide is set by the frontend as Date.getTime() (milliseconds).
 * timestamp is set by the IC backend in nanoseconds.
 * We detect which unit is used: values > 1e15 are nanoseconds, else milliseconds.
 */
function getRideDateMs(record: {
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
  return new Date(getRideDateMs(record)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function tsToISO(record: { dateOfRide?: bigint; timestamp: bigint }): string {
  const d = new Date(getRideDateMs(record));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function socColor(soc?: number): string {
  if (soc == null) return "#94a3b8";
  if (soc >= 60) return "#65a30d";
  if (soc >= 30) return "#d97706";
  return "#dc2626";
}

function rangeColor(km: number): string {
  if (km >= 50) return "#65a30d";
  if (km >= 25) return "#d97706";
  return "#dc2626";
}

function formatSoc(val?: number): string {
  return val != null ? `${val}%` : "—";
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

// ─── Types ────────────────────────────────────────────────────────────────────

interface Filters {
  dateFrom: string;
  dateTo: string;
  modelId: string;
  routeId: string;
  rider: string;
}

// ─── RecordDetailModal ────────────────────────────────────────────────────────

function RecordDetailModal({
  record,
  onClose,
}: {
  record: TestRecord;
  onClose: () => void;
}) {
  const date = new Date(getRideDateMs(record));

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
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
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      data-ocid="analyst-record-detail-modal"
    >
      <div
        className="absolute inset-0 bg-black/50"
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
            data-ocid="close-analyst-record-detail"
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
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <span className="text-green-600">✓</span> No issues reported
              </div>
            ) : (
              <div className="space-y-1.5">
                {record.issues.map((issue, i) => (
                  <div
                    key={`issue-${issueFlagName(issue.flag)}-${i}`}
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

// ─── Filter Panel ─────────────────────────────────────────────────────────────

function FilterPanel({
  filters,
  modelOptions,
  routeOptions,
  onChange,
  totalShown,
  totalAll,
}: {
  filters: Filters;
  modelOptions: Array<{ id: string; name: string }>;
  routeOptions: Array<{ id: string; name: string }>;
  onChange: (f: Filters) => void;
  totalShown: number;
  totalAll: number;
}) {
  function set(key: keyof Filters, value: string) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <Card className="border-border bg-card" data-ocid="analyst-filter-panel">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center justify-between">
          <span>Filter Records</span>
          <span className="text-xs font-normal text-muted-foreground">
            Showing {totalShown} of {totalAll}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Date From</Label>
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => set("dateFrom", e.target.value)}
              className="bg-background border-input text-foreground text-sm h-10"
              data-ocid="filter-date-from"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Date To</Label>
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => set("dateTo", e.target.value)}
              className="bg-background border-input text-foreground text-sm h-10"
              data-ocid="filter-date-to"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Vehicle Model
            </Label>
            <Select
              value={filters.modelId}
              onValueChange={(v) => set("modelId", v)}
            >
              <SelectTrigger
                className="bg-background border-input text-sm h-10"
                data-ocid="filter-model"
              >
                <SelectValue placeholder="All models" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All models</SelectItem>
                {modelOptions.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Route</Label>
            <Select
              value={filters.routeId}
              onValueChange={(v) => set("routeId", v)}
            >
              <SelectTrigger
                className="bg-background border-input text-sm h-10"
                data-ocid="filter-route"
              >
                <SelectValue placeholder="All routes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All routes</SelectItem>
                {routeOptions.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Rider Name</Label>
            <Input
              type="text"
              placeholder="Search rider…"
              value={filters.rider}
              onChange={(e) => set("rider", e.target.value)}
              className="bg-background border-input text-foreground text-sm h-10"
              data-ocid="filter-rider"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Issue Status Badge ───────────────────────────────────────────────────────

function formatClosedDate(ts: bigint): string {
  const ms = Number(ts) > 1e15 ? Number(ts) / 1_000_000 : Number(ts);
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function IssueStatusBadge({ ticket }: { ticket?: IssueTicket }) {
  if (
    !ticket ||
    ticket.status === IssueStatus.Open ||
    ticket.status === IssueStatus.InProgress
  ) {
    return (
      <span className="inline-flex items-center rounded-full border border-orange-300 bg-orange-50 px-1.5 py-0 text-[10px] font-medium text-orange-700">
        Open
      </span>
    );
  }
  if (ticket.status === IssueStatus.PendingApproval) {
    return (
      <span className="inline-flex items-center rounded-full border border-yellow-300 bg-yellow-50 px-1.5 py-0 text-[10px] font-medium text-yellow-700">
        Pending
      </span>
    );
  }
  if (ticket.status === IssueStatus.Closed) {
    const dateStr = ticket.closedAt ? formatClosedDate(ticket.closedAt) : "";
    return (
      <span className="inline-flex items-center rounded-full border border-green-300 bg-green-50 px-1.5 py-0 text-[10px] font-medium text-green-700">
        Closed{dateStr ? ` ${dateStr}` : ""}
      </span>
    );
  }
  if (ticket.status === IssueStatus.Rejected) {
    return (
      <span className="inline-flex items-center rounded-full border border-red-300 bg-red-50 px-1.5 py-0 text-[10px] font-medium text-red-700">
        Rejected
      </span>
    );
  }
  return null;
}

// ─── Table Row ────────────────────────────────────────────────────────────────

function RecordRow({
  record,
  index,
  onRowClick,
  onPhotoClick,
  ticketsByRecordId,
}: {
  record: TestRecord;
  index: number;
  onRowClick: (record: TestRecord) => void;
  onPhotoClick: (e: React.MouseEvent, urls: string[]) => void;
  ticketsByRecordId?: Map<string, IssueTicket[]>;
}) {
  const rangeAchieved = Math.max(0, record.rangeStopKm - record.rangeStartKm);
  const hasPhotos = record.photoUrls && record.photoUrls.length > 0;

  // Build per-issue ticket lookup for this record
  const recordTickets = ticketsByRecordId?.get(record.id.toString()) ?? [];

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.3) }}
      className="border-b border-border hover:bg-muted/30 transition-colors cursor-pointer"
      onClick={() => onRowClick(record)}
      data-ocid={`record-row-${record.id}`}
    >
      <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
        {tsToDate(record)}
      </td>
      <td className="px-3 py-2.5 text-sm font-medium text-foreground whitespace-nowrap">
        {record.vehicleModelName}
      </td>
      <td className="px-3 py-2.5 text-sm text-muted-foreground whitespace-nowrap">
        {record.routeName}
      </td>
      <td className="px-3 py-2.5 text-sm text-foreground whitespace-nowrap">
        {record.riderName}
      </td>
      <td className="px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-muted-foreground">
        {record.rangeStartKm}
      </td>
      <td className="px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-muted-foreground">
        {record.rangeStopKm}
      </td>
      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
        <span
          className="text-sm font-semibold"
          style={{ color: rangeColor(rangeAchieved) }}
        >
          {rangeAchieved} km
        </span>
      </td>
      <td className="px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap">
        <span style={{ color: socColor(record.startSoc) }}>
          {formatSoc(record.startSoc)}
        </span>
      </td>
      <td className="px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap">
        <span style={{ color: socColor(record.stopSoc) }}>
          {formatSoc(record.stopSoc)}
        </span>
      </td>
      <td className="px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-foreground">
        {record.topSpeedKmh} km/h
      </td>
      <td className="px-3 py-2.5 text-sm text-right tabular-nums whitespace-nowrap text-muted-foreground">
        {record.avgSpeedKmh} km/h
      </td>
      {/* Clickable photo badge */}
      <td className="px-3 py-2.5 text-center">
        {hasPhotos ? (
          <button
            type="button"
            onClick={(e) => onPhotoClick(e, record.photoUrls)}
            className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors bg-primary/8 hover:bg-primary/15 px-2 py-1 rounded-md"
            aria-label={`View ${record.photoUrls.length} photos`}
            data-ocid={`analyst-photo-badge-${record.id}`}
          >
            <Camera size={11} />
            <span>{record.photoUrls.length}</span>
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>
      <td className="px-3 py-2.5">
        <div className="flex flex-wrap gap-1 min-w-[140px]">
          {record.issues.length === 0 ? (
            <span className="text-xs text-muted-foreground">—</span>
          ) : (
            record.issues.map((issue, i) => {
              const flagName = issueFlagName(issue.flag);
              const ticket =
                recordTickets.find((t) => issueFlagName(t.flag) === flagName) ??
                recordTickets[i];
              return (
                <span
                  key={`${flagName}-issue-${record.id.toString()}-${i.toString()}`}
                  className="inline-flex flex-col gap-0.5"
                >
                  <Badge
                    variant="outline"
                    className={`text-[10px] px-1.5 py-0 ${ISSUE_BADGE[flagName] ?? ""}`}
                    title={issue.description}
                  >
                    {flagName}
                  </Badge>
                  <IssueStatusBadge ticket={ticket} />
                </span>
              );
            })
          )}
        </div>
      </td>
    </motion.tr>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <tr>
      <td colSpan={13} className="text-center py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3"
          data-ocid="analyst-reports-empty"
        >
          <span className="text-5xl">{filtered ? "🔍" : "📋"}</span>
          <p className="text-foreground font-semibold">
            {filtered ? "No matching records" : "No test records yet"}
          </p>
          <p className="text-sm text-muted-foreground">
            {filtered
              ? "Try adjusting your filter criteria"
              : "Records will appear here once riders submit tests"}
          </p>
        </motion.div>
      </td>
    </tr>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function AnalystReports() {
  const { data: records = [], isLoading: loadingRecords } = useTestRecords();
  const { data: models = [], isLoading: loadingModels } = useVehicleModels();
  const { data: routes = [], isLoading: loadingRoutes } = useRoutes();
  const { data: issueTickets = [] } = useIssueTickets();

  const isLoading = loadingRecords || loadingModels || loadingRoutes;

  // Build lookup map: recordId (string) -> IssueTicket[]
  const ticketsByRecordId = useMemo(() => {
    const map = new Map<string, IssueTicket[]>();
    for (const ticket of issueTickets) {
      const key = ticket.testRecordId.toString();
      const existing = map.get(key) ?? [];
      existing.push(ticket);
      map.set(key, existing);
    }
    return map;
  }, [issueTickets]);

  const [filters, setFilters] = useState<Filters>({
    dateFrom: "",
    dateTo: "",
    modelId: "all",
    routeId: "all",
    rider: "",
  });

  const [detailRecord, setDetailRecord] = useState<TestRecord | null>(null);
  const [galleryUrls, setGalleryUrls] = useState<string[] | null>(null);

  const modelOptions = useMemo(
    () => models.map((m) => ({ id: m.id.toString(), name: m.name })),
    [models],
  );
  const routeOptions = useMemo(
    () => routes.map((r) => ({ id: r.id.toString(), name: r.name })),
    [routes],
  );

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const dateStr = tsToISO(r);
      if (filters.dateFrom && dateStr < filters.dateFrom) return false;
      if (filters.dateTo && dateStr > filters.dateTo) return false;
      if (
        filters.modelId !== "all" &&
        r.vehicleModelId.toString() !== filters.modelId
      )
        return false;
      if (filters.routeId !== "all" && r.routeId.toString() !== filters.routeId)
        return false;
      if (
        filters.rider &&
        !r.riderName.toLowerCase().includes(filters.rider.toLowerCase())
      )
        return false;
      return true;
    });
  }, [records, filters]);

  const hasActiveFilter =
    filters.dateFrom !== "" ||
    filters.dateTo !== "" ||
    filters.modelId !== "all" ||
    filters.routeId !== "all" ||
    filters.rider !== "";

  function handleRowClick(record: TestRecord) {
    setDetailRecord(record);
  }

  function handlePhotoClick(e: React.MouseEvent, urls: string[]) {
    e.stopPropagation(); // prevent row click from firing
    setGalleryUrls(urls);
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-ocid="analyst-reports-loading">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-32 rounded-lg" />
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-ocid="analyst-reports">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1 className="text-2xl font-display font-bold text-foreground">
          Test Reports
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          View-only — click any row to see full session details
        </p>
      </motion.div>

      {/* Filters */}
      <FilterPanel
        filters={filters}
        modelOptions={modelOptions}
        routeOptions={routeOptions}
        onChange={setFilters}
        totalShown={filtered.length}
        totalAll={records.length}
      />

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card
          className="border-border bg-card overflow-hidden"
          data-ocid="analyst-reports-table"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20 sticky top-0">
                  {[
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
                    { label: "Issues", align: "left" },
                  ].map((h) => (
                    <th
                      key={h.label}
                      className={`px-3 py-3 text-xs font-semibold text-foreground whitespace-nowrap ${
                        h.align === "right"
                          ? "text-right"
                          : h.align === "center"
                            ? "text-center"
                            : "text-left"
                      }`}
                    >
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <EmptyState filtered={hasActiveFilter} />
                ) : (
                  filtered.map((r, i) => (
                    <RecordRow
                      key={r.id.toString()}
                      record={r}
                      index={i}
                      onRowClick={handleRowClick}
                      onPhotoClick={handlePhotoClick}
                      ticketsByRecordId={ticketsByRecordId}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-border bg-muted/20 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {filtered.length} record{filtered.length !== 1 ? "s" : ""}{" "}
                displayed
              </span>
              <span className="text-xs text-muted-foreground">
                Click any row to view full details · View only
              </span>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Record detail modal */}
      {detailRecord && (
        <RecordDetailModal
          record={detailRecord}
          onClose={() => setDetailRecord(null)}
        />
      )}

      {/* Photo gallery modal */}
      {galleryUrls && (
        <PhotoGalleryModal
          urls={galleryUrls}
          onClose={() => setGalleryUrls(null)}
        />
      )}
    </div>
  );
}

// ─── Inline photo gallery modal ───────────────────────────────────────────────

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
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-1.5 h-auto"
            aria-label="Close"
          >
            <X size={18} />
          </Button>
        </div>
        <PhotoGallery urls={urls} maxVisible={12} />
      </div>
    </div>,
    document.body,
  );
}
