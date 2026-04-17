import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  Issue,
  IssueTicket,
  IssueTicketSummary,
  RiderRating,
  Route,
  TechnicianRating,
  TestPurpose,
  TestRecord,
  TestingMode,
  TopIssueSummary,
  UserProfile,
  VehicleModel,
} from "../backend";
import { IssueFlag, UserRole, VehicleType } from "../backend";
import type { ModelId, RecordId, RouteId } from "../backend";
import type { TechnicianProfile } from "../types";

function useActorReady() {
  const { actor, isFetching } = useActor(createActor);
  return { actor, ready: !!actor && !isFetching };
}

// ─── Test Records ───────────────────────────────────────────────────────────

export function useTestRecords() {
  const { actor, ready } = useActorReady();
  return useQuery<TestRecord[]>({
    queryKey: ["testRecords"],
    queryFn: async (): Promise<TestRecord[]> => {
      if (!actor) return [];
      // listTestRecords returns Array<TestRecord> directly — no Result wrapper
      const res = await actor.listTestRecords();
      // Treat ANY array response as valid (covers empty [] too)
      if (Array.isArray(res)) return res as TestRecord[];
      // Should never happen, but guard against unexpected Result-style wrap
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: TestRecord[] };
        if (r.__kind__ === "ok" && Array.isArray(r.ok)) return r.ok;
      }
      // res is truthy but not an array — treat as single-item (should not occur)
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    staleTime: 30000,
  });
}

// ─── Daily Run KM (direct backend query) ────────────────────────────────────

export function useDailyRunKm() {
  const { actor, ready } = useActorReady();
  return useQuery<number>({
    queryKey: ["dailyRunKm"],
    queryFn: async (): Promise<number> => {
      if (!actor) return 0;
      // getDailyRunKm returns Float (number) directly
      return actor.getDailyRunKm();
    },
    enabled: ready,
    refetchOnWindowFocus: false,
    retry: 3,
    staleTime: 30000,
  });
}

// ─── Overall Total KM (direct backend query) ─────────────────────────────────

export function useOverallTotalKm() {
  const { actor, ready } = useActorReady();
  return useQuery<number>({
    queryKey: ["overallTotalKm"],
    queryFn: async (): Promise<number> => {
      if (!actor) return 0;
      // getOverallTotalKm returns Float (number) directly
      return actor.getOverallTotalKm();
    },
    enabled: ready,
    refetchOnWindowFocus: false,
    retry: 3,
    staleTime: 30000,
  });
}

export function useTestRecord(id: RecordId) {
  const { actor, ready } = useActorReady();
  return useQuery<TestRecord | null>({
    queryKey: ["testRecord", id.toString()],
    queryFn: async (): Promise<TestRecord | null> => {
      if (!actor) return null;
      // getTestRecord returns [] | [TestRecord] (Candid optional)
      const res = await actor.getTestRecord(id);
      if (Array.isArray(res)) return res[0] ?? null;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: TestRecord | null };
        return r.__kind__ === "ok" ? (r.ok ?? null) : null;
      }
      return (res as TestRecord | null) ?? null;
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useAddTestRecord() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      vehicleModelId: ModelId;
      routeId: RouteId;
      riderName: string;
      rangeStartKm: number;
      rangeStopKm: number;
      startSoc: number | null;
      stopSoc: number | null;
      topSpeedKmh: number;
      avgSpeedKmh: number;
      issues: Issue[];
      photoUrls?: string[];
      testingMode?: TestingMode | null;
      customRoute?: string | null;
      riderWeight?: number | null;
      coRiderWeight?: number | null;
      testPurpose?: TestPurpose | null;
      dateOfRide?: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.submitTestRecord(
        params.vehicleModelId,
        params.routeId,
        params.riderName,
        params.rangeStartKm,
        params.rangeStopKm,
        params.startSoc,
        params.stopSoc,
        params.topSpeedKmh,
        params.avgSpeedKmh,
        params.issues,
        params.photoUrls ?? null,
        params.testingMode ?? null,
        params.customRoute ?? null,
        params.riderWeight ?? null,
        params.coRiderWeight ?? null,
        params.testPurpose ?? null,
        params.dateOfRide != null ? BigInt(params.dateOfRide) : null,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["testRecords"] });
      qc.invalidateQueries({ queryKey: ["topIssues"] });
    },
  });
}

export function useAdminCreateTestRecord() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      vehicleModelId: ModelId;
      routeId: RouteId;
      riderName: string;
      rangeStartKm: number;
      rangeStopKm: number;
      startSoc: number | null;
      stopSoc: number | null;
      topSpeedKmh: number;
      avgSpeedKmh: number;
      issues: Issue[];
      photoUrls?: string[];
      testingMode?: TestingMode | null;
      customRoute?: string | null;
      riderWeight?: number | null;
      coRiderWeight?: number | null;
      testPurpose?: TestPurpose | null;
      dateOfRide?: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.adminCreateTestRecord(
        params.vehicleModelId,
        params.routeId,
        params.riderName,
        params.rangeStartKm,
        params.rangeStopKm,
        params.startSoc,
        params.stopSoc,
        params.topSpeedKmh,
        params.avgSpeedKmh,
        params.issues,
        params.photoUrls ?? null,
        params.testingMode ?? null,
        params.customRoute ?? null,
        params.riderWeight ?? null,
        params.coRiderWeight ?? null,
        params.testPurpose ?? null,
        params.dateOfRide != null ? BigInt(params.dateOfRide) : null,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["testRecords"] });
      qc.invalidateQueries({ queryKey: ["topIssues"] });
    },
  });
}

export function useDeleteTestRecord() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: RecordId) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.deleteTestRecord(id);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["testRecords"] });
      qc.invalidateQueries({ queryKey: ["topIssues"] });
    },
  });
}

// ─── Vehicle Models ──────────────────────────────────────────────────────────

export function useVehicleModels() {
  const { actor, ready } = useActorReady();
  return useQuery<VehicleModel[]>({
    queryKey: ["vehicleModels"],
    queryFn: async (): Promise<VehicleModel[]> => {
      if (!actor) return [];
      // listVehicleModels returns Array<VehicleModel> directly
      const res = await actor.listVehicleModels();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: VehicleModel[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useAddVehicleModel() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      vehicleType: VehicleType;
      specs: string;
      gpsTracked: boolean;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.addVehicleModel(
        params.name,
        params.vehicleType,
        params.specs,
        params.gpsTracked,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicleModels"] }),
  });
}

export function useUpdateVehicleModel() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: ModelId;
      name: string;
      vehicleType: VehicleType;
      specs: string;
      gpsTracked: boolean;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.updateVehicleModel(
        params.id,
        params.name,
        params.vehicleType,
        params.specs,
        params.gpsTracked,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicleModels"] }),
  });
}

export function useDeleteVehicleModel() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: ModelId) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.deleteVehicleModel(id);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicleModels"] }),
  });
}

// ─── Routes ──────────────────────────────────────────────────────────────────

export function useRoutes() {
  const { actor, ready } = useActorReady();
  return useQuery<Route[]>({
    queryKey: ["routes"],
    queryFn: async (): Promise<Route[]> => {
      if (!actor) return [];
      // listRoutes returns Array<Route> directly
      const res = await actor.listRoutes();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: Route[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useAddRoute() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      description: string;
      distanceKm: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.addRoute(
        params.name,
        params.description,
        params.distanceKm,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["routes"] }),
  });
}

export function useUpdateRoute() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: RouteId;
      name: string;
      distanceKm: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.updateRoute(
        params.id,
        params.name,
        params.distanceKm,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["routes"] }),
  });
}

export function useDeleteRoute() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: RouteId) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.deleteRoute(id);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["routes"] }),
  });
}

// ─── Users ───────────────────────────────────────────────────────────────────

export function useUsers() {
  const { actor, ready } = useActorReady();
  return useQuery<UserProfile[]>({
    queryKey: ["users"],
    queryFn: async (): Promise<UserProfile[]> => {
      if (!actor) return [];
      // listAllUsers returns Array<UserProfile> directly
      const res = await actor.listAllUsers();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: UserProfile[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useCreateUserByAdmin() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      username: string;
      password: string;
      name: string;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.createUserByAdmin(
        params.username,
        params.password,
        params.name,
        params.role,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useDeleteUserByUsername() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (username: string) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.deleteUserByUsername(username);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUserRoleByUsername() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { username: string; newRole: UserRole }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.updateUserRoleByUsername(
        params.username,
        params.newRole,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useAdminChangePassword() {
  const { actor } = useActorReady();
  return useMutation({
    mutationFn: async (params: { username: string; newPassword: string }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.adminChangePassword(
        params.username,
        params.newPassword,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
  });
}

// ─── Records filtered by issue flag (client-side from cache) ─────────────────

export function useRecordsByIssueFlag(flagKey: string) {
  const { data: records = [], isLoading } = useTestRecords();
  const filtered = records.filter((r) =>
    r.issues.some((issue) => {
      const name =
        typeof issue.flag === "string"
          ? issue.flag
          : issue.flag && typeof issue.flag === "object"
            ? (Object.keys(issue.flag as object)[0] ?? String(issue.flag))
            : String(issue.flag);
      return name === flagKey;
    }),
  );
  return { data: filtered, isLoading };
}

// ─── Top Issues ───────────────────────────────────────────────────────────────

export function useTopIssues(limit = 5) {
  const { actor, ready } = useActorReady();
  return useQuery<Array<TopIssueSummary>>({
    queryKey: ["topIssues", limit],
    queryFn: async (): Promise<Array<TopIssueSummary>> => {
      if (!actor) return [];
      // getTopIssues returns Array<TopIssueSummary> directly
      const res = await actor.getTopIssues(BigInt(limit));
      if (Array.isArray(res)) return res as TopIssueSummary[];
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: TopIssueSummary[] };
        return r.__kind__ === "ok" && Array.isArray(r.ok) ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
    retry: 3,
    staleTime: 30000,
  });
}

// ─── Change Password ──────────────────────────────────────────────────────────

export function useChangePassword() {
  const { actor } = useActorReady();
  return useMutation({
    mutationFn: async (params: {
      username: string;
      currentPassword: string;
      newPassword: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.changePassword(
        params.username,
        params.currentPassword,
        params.newPassword,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
  });
}

// ─── Rider Rating ─────────────────────────────────────────────────────────────

export function useGetRiderRating(username: string) {
  const { actor, ready } = useActorReady();
  return useQuery<RiderRating | null>({
    queryKey: ["riderRating", username],
    queryFn: async (): Promise<RiderRating | null> => {
      if (!actor || !username) return null;
      // getRiderRating returns [] | [RiderRating] (Candid optional)
      const res = await actor.getRiderRating(username);
      if (Array.isArray(res)) return res[0] ?? null;
      if (res === null || res === undefined) return null;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: RiderRating | null };
        return r.__kind__ === "ok" ? (r.ok ?? null) : null;
      }
      return (res as RiderRating | null) ?? null;
    },
    enabled: ready && !!username,
    refetchOnWindowFocus: false,
  });
}

export function useSetAdminRating() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      username: string;
      rating: number;
      comment: string | null;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.setAdminRatingForRider(
        params.username,
        BigInt(params.rating),
        params.comment,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["riderRating", variables.username] });
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useRecalculateRating() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (username: string) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.recalculateRiderRating(username);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: (_data, username) => {
      qc.invalidateQueries({ queryKey: ["riderRating", username] });
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

// ─── Issue Tickets ────────────────────────────────────────────────────────────

/**
 * All open issues — listOpenIssues returns Array<IssueTicket> directly.
 * Use this for Technician dashboards so ALL open issues are visible.
 */
export function useIssueTickets() {
  const { actor, ready } = useActorReady();
  return useQuery<IssueTicket[]>({
    queryKey: ["issueTickets"],
    queryFn: async (): Promise<IssueTicket[]> => {
      if (!actor) return [];
      const res = await actor.listIssueTickets();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: IssueTicket[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useOpenIssues() {
  const { actor, ready } = useActorReady();
  return useQuery<IssueTicket[]>({
    queryKey: ["openIssues"],
    queryFn: async (): Promise<IssueTicket[]> => {
      if (!actor) return [];
      const res = await actor.listOpenIssues();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: IssueTicket[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useOpenIssuesByUsername(username: string) {
  const { actor, ready } = useActorReady();
  return useQuery<IssueTicket[]>({
    queryKey: ["openIssuesByUsername", username],
    queryFn: async (): Promise<IssueTicket[]> => {
      if (!actor || !username) return [];
      // listActionableIssues returns all open/actionable issues for Technicians
      const res = await actor.listActionableIssues();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: IssueTicket[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready && !!username,
    refetchOnWindowFocus: false,
  });
}

export function useMyIssues(technicianId: string) {
  const { actor, ready } = useActorReady();
  return useQuery<IssueTicketSummary[]>({
    queryKey: ["myIssues", technicianId],
    queryFn: async (): Promise<IssueTicketSummary[]> => {
      if (!actor || !technicianId) return [];
      // listIssuesByTechnician returns Array<IssueTicketSummary> directly
      const res = await actor.listIssuesByTechnician(technicianId);
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: IssueTicketSummary[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready && !!technicianId,
    refetchOnWindowFocus: false,
  });
}

export function useIssueTicket(id: bigint) {
  const { actor, ready } = useActorReady();
  return useQuery<IssueTicket | null>({
    queryKey: ["issueTicket", id.toString()],
    queryFn: async (): Promise<IssueTicket | null> => {
      if (!actor) return null;
      // getIssueTicket returns [] | [IssueTicket] (Candid optional)
      const res = await actor.getIssueTicket(id);
      if (Array.isArray(res)) return res[0] ?? null;
      if (res === null || res === undefined) return null;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: IssueTicket | null };
        return r.__kind__ === "ok" ? (r.ok ?? null) : null;
      }
      return (res as IssueTicket | null) ?? null;
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useClaimIssue() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: bigint; technicianId: string }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.claimIssue(params.id, params.technicianId);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["openIssues"] });
      qc.invalidateQueries({ queryKey: ["openIssuesByUsername"] });
      qc.invalidateQueries({ queryKey: ["myIssues"] });
      qc.invalidateQueries({
        queryKey: ["issueTicket", variables.id.toString()],
      });
    },
  });
}

/**
 * Submit issue closure — calls submitIssueClosure(id, technicianId, cost, partNumbers, proofUrls, notes, workDescription, correctiveAction)
 * NOTE: partNumbers is a comma-separated STRING per the backend signature.
 */
export function useSubmitIssueClosure() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      technicianId: string;
      proofUrls: string[];
      cost: number;
      partNumbers: string;
      notes: string;
      workDescription: string;
      correctiveAction: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.submitIssueClosure(
        params.id,
        params.technicianId,
        params.cost,
        params.partNumbers,
        params.proofUrls,
        params.notes,
        params.workDescription || null,
        params.correctiveAction || null,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["myIssues"] });
      qc.invalidateQueries({
        queryKey: ["issueTicket", variables.id.toString()],
      });
      qc.invalidateQueries({ queryKey: ["adminPendingApprovals"] });
      qc.invalidateQueries({ queryKey: ["openIssues"] });
      qc.invalidateQueries({ queryKey: ["openIssuesByUsername"] });
    },
  });
}

/**
 * Admin pending approvals — adminListPendingApprovals returns Array<IssueTicket> directly.
 */
export function useAdminPendingApprovals(adminUsername?: string) {
  const { actor, ready } = useActorReady();
  return useQuery<IssueTicket[]>({
    queryKey: adminUsername
      ? ["adminPendingApprovalsByUsername", adminUsername]
      : ["adminPendingApprovals"],
    queryFn: async (): Promise<IssueTicket[]> => {
      if (!actor) return [];
      // adminListPendingApprovals returns Array<IssueTicket> directly
      const res = await actor.adminListPendingApprovals();
      if (Array.isArray(res)) return res;
      if (res && typeof res === "object" && "__kind__" in res) {
        const r = res as { __kind__: string; ok?: IssueTicket[] };
        return r.__kind__ === "ok" && r.ok ? r.ok : [];
      }
      return [];
    },
    enabled: ready,
    refetchOnWindowFocus: false,
  });
}

export function useAdminApproveIssue() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: bigint; adminUsername: string }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.adminApproveIssue(
        params.id,
        params.adminUsername,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminPendingApprovals"] });
      qc.invalidateQueries({ queryKey: ["adminPendingApprovalsByUsername"] });
      qc.invalidateQueries({ queryKey: ["myIssues"] });
      qc.invalidateQueries({ queryKey: ["technicianProfile"] });
    },
  });
}

export function useAdminRejectIssue() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      adminUsername: string;
      reason: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.adminRejectIssue(
        params.id,
        params.adminUsername,
        params.reason,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminPendingApprovals"] });
      qc.invalidateQueries({ queryKey: ["adminPendingApprovalsByUsername"] });
      qc.invalidateQueries({ queryKey: ["myIssues"] });
    },
  });
}

/**
 * Force reconcile — Admin-only. Backfills issue tickets for any test records
 * that have issues but no corresponding ticket.
 */
export function useAdminForceReconcile() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (adminUsername: string) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.adminForceReconcile(adminUsername);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok; // returns bigint count of tickets created
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["openIssues"] });
      qc.invalidateQueries({ queryKey: ["openIssuesByUsername"] });
      qc.invalidateQueries({ queryKey: ["adminPendingApprovals"] });
      qc.invalidateQueries({ queryKey: ["adminPendingApprovalsByUsername"] });
    },
  });
}

export function useTechnicianProfile(technicianId: string) {
  const { actor, ready } = useActorReady();
  return useQuery<TechnicianProfile | null>({
    queryKey: ["technicianProfile", technicianId],
    queryFn: async (): Promise<TechnicianProfile | null> => {
      if (!actor || !technicianId) return null;
      const res = await actor.getTechnicianProfile(technicianId);
      if (res.__kind__ === "ok") return res.ok;
      return null;
    },
    enabled: ready && !!technicianId,
    refetchOnWindowFocus: false,
  });
}

export function useSetTechnicianRating() {
  const { actor } = useActorReady();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { technicianId: string; rating: number }) => {
      if (!actor) throw new Error("Actor not ready");
      const res = await actor.setAdminRatingForTechnician(
        params.technicianId,
        BigInt(params.rating),
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["technicianProfile", variables.technicianId],
      });
      qc.invalidateQueries({
        queryKey: ["technicianRating", variables.technicianId],
      });
    },
  });
}

export function useTechnicianRating(technicianId: string) {
  const { actor, ready } = useActorReady();
  return useQuery<TechnicianRating | null>({
    queryKey: ["technicianRating", technicianId],
    queryFn: async (): Promise<TechnicianRating | null> => {
      if (!actor || !technicianId) return null;
      const res = await actor.getTechnicianRating(technicianId);
      if (res.__kind__ === "ok") return res.ok;
      return null;
    },
    enabled: ready && !!technicianId,
    refetchOnWindowFocus: false,
  });
}

// Re-export enums and types for convenience
export { IssueFlag, UserRole, VehicleType };
export type {
  IssueTicket,
  IssueTicketSummary,
  RiderRating,
  TechnicianRating,
  TestingMode,
  TestPurpose,
};
