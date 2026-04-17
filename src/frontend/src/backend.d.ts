import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface RiderRating {
    adminRating?: bigint;
    username: string;
    adminRatingComment?: string;
    aiScoreTimestamp?: Timestamp;
    aiScore?: number;
    aiScoreFactors?: AiScoreFactors;
    adminRatingTimestamp?: Timestamp;
}
export type Timestamp = bigint;
export type ModelId = bigint;
export interface TechnicianIssueEntry {
    testRecordId: RecordId;
    cost?: number;
    flag: IssueFlag;
    description: string;
    ticketId: bigint;
    vehicleModel: string;
    daysToClose: number;
    closedAt: Timestamp;
    partNumbers: Array<string>;
    route: string;
}
export type RouteId = bigint;
export interface TestRecord {
    id: RecordId;
    photoUrls: Array<string>;
    rangeStartKm: number;
    vehicleModelName: string;
    startSoc?: number;
    stopSoc?: number;
    createdBy: Principal;
    coRiderWeight?: number;
    vehicleModelId: ModelId;
    routeName: string;
    testingMode?: TestingMode;
    issues: Array<Issue>;
    customRoute?: string;
    routeId: RouteId;
    rangeStopKm: number;
    topSpeedKmh: number;
    testPurpose?: TestPurpose;
    timestamp: Timestamp;
    riderName: string;
    avgSpeedKmh: number;
    dateOfRide?: Timestamp;
    riderWeight?: number;
}
export type TestPurpose = {
    __kind__: "ComponentTest";
    ComponentTest: null;
} | {
    __kind__: "Range";
    Range: null;
} | {
    __kind__: "Durability";
    Durability: null;
} | {
    __kind__: "Others";
    Others: string;
};
export interface VehicleModel {
    id: ModelId;
    vehicleType: VehicleType;
    name: string;
    createdAt: Timestamp;
    specs: string;
    gpsTracked: boolean;
}
export interface TopIssueWithDetails {
    records: Array<TestRecord>;
    flag: IssueFlag;
    count: bigint;
}
export interface IssueTicket {
    id: bigint;
    status: IssueStatus;
    testRecordId: RecordId;
    cost?: number;
    flag: IssueFlag;
    createdAt: Timestamp;
    rejectionReason?: string;
    riderId: string;
    submittedAt?: Timestamp;
    description: string;
    workProofUrls: Array<string>;
    vehicleModel: string;
    workDescription?: string;
    closedAt?: Timestamp;
    partNumbers: Array<string>;
    assignedTechnicianId?: string;
    adminApprovedAt?: Timestamp;
    adminApprovedBy?: string;
    correctiveAction?: string;
    route: string;
}
export interface TopIssueSummary {
    flag: IssueFlag;
    count: bigint;
}
export type RecordId = bigint;
export interface IssueTicketSummary {
    id: bigint;
    status: IssueStatus;
    testRecordId: RecordId;
    cost?: number;
    flag: IssueFlag;
    createdAt: Timestamp;
    riderId: string;
    description: string;
    vehicleModel: string;
    closedAt?: Timestamp;
    partNumbers: Array<string>;
    assignedTechnicianId?: string;
    route: string;
}
export interface Issue {
    flag: IssueFlag;
    description: string;
}
export interface AiScoreFactors {
    behaviorScore: number;
    totalKm: number;
    issueCount: bigint;
    workingDays: bigint;
}
export type TestingMode = {
    __kind__: "Eco";
    Eco: null;
} | {
    __kind__: "Sport";
    Sport: null;
} | {
    __kind__: "City";
    City: null;
} | {
    __kind__: "Other";
    Other: string;
};
export interface TechnicianRating {
    adminRating?: bigint;
    username: string;
    totalIssuesClosed: bigint;
    avgDaysToClose: number;
    aiScore: number;
}
export interface UserProfile {
    adminRating?: bigint;
    principal: Principal;
    username?: string;
    adminRatingComment?: string;
    name: string;
    createdAt: Timestamp;
    role: UserRole;
    technicianAdminRating?: bigint;
    passwordHash?: string;
    aiScoreTimestamp?: Timestamp;
    aiScore?: number;
    aiScoreFactors?: AiScoreFactors;
    adminRatingTimestamp?: Timestamp;
}
export interface Route {
    id: RouteId;
    name: string;
    createdAt: Timestamp;
    description: string;
    distanceKm: number;
}
export enum IssueFlag {
    Safety = "Safety",
    Software = "Software",
    Mechanical = "Mechanical",
    Performance = "Performance",
    Electrical = "Electrical",
    Other = "Other"
}
export enum IssueStatus {
    Open = "Open",
    Closed = "Closed",
    Rejected = "Rejected",
    PendingApproval = "PendingApproval",
    InProgress = "InProgress"
}
export enum UserRole {
    Technician = "Technician",
    Rider = "Rider",
    Analyst = "Analyst",
    Admin = "Admin"
}
export enum VehicleType {
    TwoWheeler = "TwoWheeler",
    ThreeWheeler = "ThreeWheeler"
}
export interface backendInterface {
    addRoute(name: string, description: string, distanceKm: number): Promise<{
        __kind__: "ok";
        ok: Route;
    } | {
        __kind__: "err";
        err: string;
    }>;
    addVehicleModel(name: string, vehicleType: VehicleType, specs: string, gpsTracked: boolean): Promise<{
        __kind__: "ok";
        ok: VehicleModel;
    } | {
        __kind__: "err";
        err: string;
    }>;
    adminApproveIssue(id: bigint, adminUsername: string): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    adminChangePassword(username: string, newPassword: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    adminCreateTestRecord(vehicleModelId: ModelId, routeId: RouteId, riderName: string, rangeStartKm: number, rangeStopKm: number, startSoc: number | null, stopSoc: number | null, topSpeedKmh: number, avgSpeedKmh: number, issues: Array<Issue>, photoUrls: Array<string> | null, testingMode: TestingMode | null, customRoute: string | null, riderWeight: number | null, coRiderWeight: number | null, testPurpose: TestPurpose | null, dateOfRide: bigint | null): Promise<{
        __kind__: "ok";
        ok: TestRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
    adminForceReconcile(adminUsername: string): Promise<{
        __kind__: "ok";
        ok: bigint;
    } | {
        __kind__: "err";
        err: string;
    }>;
    adminListAllIssues(): Promise<Array<IssueTicket>>;
    adminListPendingApprovals(): Promise<Array<IssueTicket>>;
    adminRejectIssue(id: bigint, adminUsername: string, reason: string): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    approveIssueClosure(id: bigint, adminUsername: string): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    changePassword(username: string, currentPassword: string, newPassword: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    claimIssue(id: bigint, technicianId: string): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createUserByAdmin(username: string, password: string, name: string, role: UserRole): Promise<{
        __kind__: "ok";
        ok: UserProfile;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteRoute(id: RouteId): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteTestRecord(id: RecordId): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteUserByUsername(username: string): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteVehicleModel(id: ModelId): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    forceReconcileIssues(): Promise<bigint>;
    getDailyRunKm(): Promise<number>;
    getIssueTicket(id: bigint): Promise<IssueTicket | null>;
    getIssuesByStatus(status: IssueStatus): Promise<Array<IssueTicket>>;
    getOverallTotalKm(): Promise<number>;
    getRiderRating(username: string): Promise<RiderRating | null>;
    getRoute(id: RouteId): Promise<Route | null>;
    getTechnicianProfile(technicianId: string): Promise<{
        __kind__: "ok";
        ok: {
            issueList: Array<TechnicianIssueEntry>;
            rating: TechnicianRating;
        };
    } | {
        __kind__: "err";
        err: string;
    }>;
    getTechnicianRating(technicianId: string): Promise<{
        __kind__: "ok";
        ok: TechnicianRating;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getTestRecord(id: RecordId): Promise<TestRecord | null>;
    getTopIssues(limit: bigint): Promise<Array<TopIssueSummary>>;
    getTopIssuesWithDetails(limit: bigint): Promise<Array<TopIssueWithDetails>>;
    getUserByUsername(username: string): Promise<UserProfile | null>;
    getVehicleModel(id: ModelId): Promise<VehicleModel | null>;
    listActionableIssues(): Promise<Array<IssueTicket>>;
    listAllUsers(): Promise<Array<UserProfile>>;
    listIssueTickets(): Promise<Array<IssueTicket>>;
    listIssuesByTechnician(technicianId: string): Promise<Array<IssueTicketSummary>>;
    listIssuesToReview(): Promise<Array<IssueTicket>>;
    listOpenIssues(): Promise<Array<IssueTicket>>;
    listRoutes(): Promise<Array<Route>>;
    listTestRecords(): Promise<Array<TestRecord>>;
    listTestRecordsByIssue(issueFlag: IssueFlag): Promise<Array<TestRecord>>;
    listTestRecordsByModel(modelId: ModelId): Promise<Array<TestRecord>>;
    listTestRecordsByRider(riderName: string): Promise<Array<TestRecord>>;
    listTestRecordsByRoute(routeId: RouteId): Promise<Array<TestRecord>>;
    listTrackedVehicleModels(): Promise<Array<VehicleModel>>;
    listVehicleModels(): Promise<Array<VehicleModel>>;
    loginWithCredentials(username: string, password: string): Promise<{
        __kind__: "ok";
        ok: UserProfile;
    } | {
        __kind__: "err";
        err: string;
    }>;
    recalculateRiderRating(username: string): Promise<{
        __kind__: "ok";
        ok: RiderRating;
    } | {
        __kind__: "err";
        err: string;
    }>;
    rejectIssueClosure(id: bigint, adminUsername: string, reason: string): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    setAdminRatingForRider(username: string, rating: bigint, comment: string | null): Promise<{
        __kind__: "ok";
        ok: RiderRating;
    } | {
        __kind__: "err";
        err: string;
    }>;
    setAdminRatingForTechnician(technicianId: string, rating: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    submitIssueClosure(id: bigint, technicianId: string, cost: number, partNumbers: string, proofUrls: Array<string>, notes: string, workDescription: string | null, correctiveAction: string | null): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    submitIssueClosureProof(id: bigint, technicianId: string, workProofUrls: Array<string>, cost: number | null, partNumbers: Array<string>, workDescription: string | null, correctiveAction: string | null): Promise<{
        __kind__: "ok";
        ok: IssueTicket;
    } | {
        __kind__: "err";
        err: string;
    }>;
    submitTestRecord(vehicleModelId: ModelId, routeId: RouteId, riderName: string, rangeStartKm: number, rangeStopKm: number, startSoc: number | null, stopSoc: number | null, topSpeedKmh: number, avgSpeedKmh: number, issues: Array<Issue>, photoUrls: Array<string> | null, testingMode: TestingMode | null, customRoute: string | null, riderWeight: number | null, coRiderWeight: number | null, testPurpose: TestPurpose | null, dateOfRide: bigint | null): Promise<{
        __kind__: "ok";
        ok: TestRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateRoute(id: RouteId, name: string, distanceKm: number): Promise<{
        __kind__: "ok";
        ok: Route;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateUserRoleByUsername(username: string, newRole: UserRole): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateVehicleModel(id: ModelId, name: string, vehicleType: VehicleType, specs: string, gpsTracked: boolean): Promise<{
        __kind__: "ok";
        ok: VehicleModel;
    } | {
        __kind__: "err";
        err: string;
    }>;
}
