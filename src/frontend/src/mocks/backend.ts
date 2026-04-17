import type { backendInterface, IssueFlag, IssueStatus, TopIssueSummary, UserRole, VehicleType, TestRecord, Route, VehicleModel, UserProfile, Issue, IssueTicket, IssueTicketSummary } from "../backend";

const mockPrincipal = { toText: () => "aaaaa-aa", _arr: new Uint8Array(29) } as unknown as ReturnType<typeof import("@icp-sdk/core/principal").Principal.fromText>;
const now = BigInt(Date.now()) * BigInt(1_000_000);

const mockRoutes: Route[] = [
  { id: BigInt(1), name: "Urban Loop Alpha", description: "City traffic test route", distanceKm: 25, createdAt: now },
  { id: BigInt(2), name: "Highway Sprint", description: "High speed highway route", distanceKm: 50, createdAt: now },
  { id: BigInt(3), name: "Hill Climb Beta", description: "Gradient performance test", distanceKm: 15, createdAt: now },
];

const mockModels: VehicleModel[] = [
  { id: BigInt(1), name: "EV-101", vehicleType: "TwoWheeler" as VehicleType, specs: "72V 40Ah Li-Ion, 3kW motor", createdAt: now, gpsTracked: false },
  { id: BigInt(2), name: "EV-102", vehicleType: "TwoWheeler" as VehicleType, specs: "72V 50Ah Li-Ion, 4kW motor", createdAt: now, gpsTracked: true },
  { id: BigInt(3), name: "EV-103", vehicleType: "ThreeWheeler" as VehicleType, specs: "96V 60Ah Li-Ion, 5kW motor", createdAt: now, gpsTracked: false },
  { id: BigInt(4), name: "EV-104", vehicleType: "ThreeWheeler" as VehicleType, specs: "96V 60Ah Li-Ion, 6kW motor", createdAt: now, gpsTracked: true },
];

const mockIssues: Issue[] = [
  { flag: "Electrical" as IssueFlag, description: "Battery Pack Overheating (EV-102)" },
  { flag: "Electrical" as IssueFlag, description: "Motor Controller Fault (EV-205)" },
  { flag: "Software" as IssueFlag, description: "Low State of Charge Alert (EV-311)" },
  { flag: "Mechanical" as IssueFlag, description: "Tire Pressure Warning (EV-115)" },
  { flag: "Software" as IssueFlag, description: "GPS Signal Loss (EV-220)" },
];

const mockTestRecords: TestRecord[] = [
  {
    id: BigInt(1), vehicleModelId: BigInt(1), vehicleModelName: "EV-101", routeId: BigInt(1), routeName: "Urban Loop Alpha",
    riderName: "Rahul Singh", rangeStartKm: 0, rangeStopKm: 90, startSoc: 85, stopSoc: 42,
    topSpeedKmh: 65, avgSpeedKmh: 42, issues: [mockIssues[0]], photoUrls: [], timestamp: now, createdBy: mockPrincipal,
  },
  {
    id: BigInt(2), vehicleModelId: BigInt(2), vehicleModelName: "EV-102", routeId: BigInt(2), routeName: "Highway Sprint",
    riderName: "Priya Sharma", rangeStartKm: 0, rangeStopKm: 60, startSoc: 62, stopSoc: 28,
    topSpeedKmh: 72, avgSpeedKmh: 55, issues: [mockIssues[1], mockIssues[2]], photoUrls: [], timestamp: now, createdBy: mockPrincipal,
  },
  {
    id: BigInt(3), vehicleModelId: BigInt(3), vehicleModelName: "EV-103", routeId: BigInt(3), routeName: "Hill Climb Beta",
    riderName: "Amit Kumar", rangeStartKm: 0, rangeStopKm: 80, startSoc: 62, stopSoc: 30,
    topSpeedKmh: 55, avgSpeedKmh: 38, issues: [mockIssues[3]], photoUrls: [], timestamp: now, createdBy: mockPrincipal,
  },
  {
    id: BigInt(4), vehicleModelId: BigInt(4), vehicleModelName: "EV-104", routeId: BigInt(1), routeName: "Urban Loop Alpha",
    riderName: "Sneha Patel", rangeStartKm: 0, rangeStopKm: 60, startSoc: 48, stopSoc: 15,
    topSpeedKmh: 60, avgSpeedKmh: 45, issues: [mockIssues[4]], photoUrls: [], timestamp: now, createdBy: mockPrincipal,
  },
];

const mockUsers: UserProfile[] = [
  { principal: mockPrincipal, username: "Admin", name: "Admin User", role: "Admin" as UserRole, createdAt: now },
  { principal: mockPrincipal, username: "rahul.rider", name: "Rahul Singh", role: "Rider" as UserRole, createdAt: now },
  { principal: mockPrincipal, username: "alex.analyst", name: "Alex Chen", role: "Analyst" as UserRole, createdAt: now },
  { principal: mockPrincipal, username: "tech1", name: "Amit Sharma", role: "Technician" as UserRole, createdAt: now, technicianAdminRating: BigInt(4), aiScore: 4.1 },
];

const mockIssueTickets: IssueTicket[] = [
  {
    id: BigInt(1), status: "PendingApproval" as IssueStatus, testRecordId: BigInt(1),
    cost: 2500, flag: "Mechanical" as IssueFlag,
    createdAt: now - BigInt(5) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    riderId: "rahul.rider", submittedAt: now - BigInt(1) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    description: "Front suspension spring broken — needs replacement",
    workProofUrls: [],
    vehicleModel: "EV-101", closedAt: undefined, partNumbers: ["SUP-2241-A", "NUT-M12-B"],
    assignedTechnicianId: "tech1", adminApprovedAt: undefined, adminApprovedBy: undefined, rejectionReason: undefined, route: "Urban Loop Alpha",
  },
  {
    id: BigInt(2), status: "InProgress" as IssueStatus, testRecordId: BigInt(2),
    cost: undefined, flag: "Electrical" as IssueFlag,
    createdAt: now - BigInt(3) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    riderId: "rahul.rider", submittedAt: undefined,
    description: "Battery voltage drop during hard acceleration",
    workProofUrls: [],
    vehicleModel: "EV-102", closedAt: undefined, partNumbers: [],
    assignedTechnicianId: "tech1", adminApprovedAt: undefined, adminApprovedBy: undefined, rejectionReason: undefined, route: "Highway Sprint",
  },
  {
    id: BigInt(3), status: "Open" as IssueStatus, testRecordId: BigInt(3),
    cost: undefined, flag: "Safety" as IssueFlag,
    createdAt: now - BigInt(1) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    riderId: "rahul.rider", submittedAt: undefined,
    description: "Brake pad worn — emergency stop distance increased",
    workProofUrls: [],
    vehicleModel: "EV-103", closedAt: undefined, partNumbers: [],
    assignedTechnicianId: undefined, adminApprovedAt: undefined, adminApprovedBy: undefined, rejectionReason: undefined, route: "Hill Climb Beta",
  },
  {
    id: BigInt(4), status: "Closed" as IssueStatus, testRecordId: BigInt(4),
    cost: 1800, flag: "Software" as IssueFlag,
    createdAt: now - BigInt(10) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    riderId: "rahul.rider", submittedAt: now - BigInt(7) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    description: "Motor controller firmware crash under heavy load",
    workProofUrls: [],
    vehicleModel: "EV-104", closedAt: now - BigInt(5) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000),
    partNumbers: ["FW-MCU-v2.1"],
    assignedTechnicianId: "tech1", adminApprovedAt: now - BigInt(5) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000), adminApprovedBy: "Admin", rejectionReason: undefined, route: "Urban Loop Alpha",
  },
];

const toSummary = (t: IssueTicket): IssueTicketSummary => ({
  id: t.id, status: t.status, testRecordId: t.testRecordId, cost: t.cost, flag: t.flag,
  createdAt: t.createdAt, riderId: t.riderId, description: t.description, vehicleModel: t.vehicleModel,
  closedAt: t.closedAt, partNumbers: t.partNumbers, assignedTechnicianId: t.assignedTechnicianId, route: t.route,
});

const ok = <T,>(val: T) => ({ __kind__: "ok" as const, ok: val });

export const mockBackend: backendInterface = {
  // Returns Array<Route> directly (no Result wrapper)
  addRoute: async (name, description, distanceKm) =>
    ok({ id: BigInt(mockRoutes.length + 1), name, description, distanceKm, createdAt: now }),

  addVehicleModel: async (name, vehicleType, specs, gpsTracked) =>
    ok({ id: BigInt(mockModels.length + 1), name, vehicleType, specs, createdAt: now, gpsTracked }),

  adminCreateTestRecord: async (vehicleModelId, routeId, riderName, rangeStartKm, rangeStopKm, startSoc, stopSoc, topSpeedKmh, avgSpeedKmh, issues, photoUrls) =>
    ok({ id: BigInt(99), vehicleModelId, vehicleModelName: "EV-101", routeId, routeName: "Urban Loop Alpha", riderName, rangeStartKm, rangeStopKm, startSoc: startSoc ?? undefined, stopSoc: stopSoc ?? undefined, topSpeedKmh, avgSpeedKmh, issues, photoUrls: photoUrls ?? [], timestamp: now, createdBy: mockPrincipal }),

  changePassword: async (_username, _currentPassword, _newPassword) => ok(null),
  adminChangePassword: async (_username, _newPassword) => ok(null),

  createUserByAdmin: async (username, _password, name, role) =>
    ok({ principal: mockPrincipal, username, name, role, createdAt: now }),

  deleteRoute: async () => ok(true),
  deleteTestRecord: async () => ok(true),
  deleteUserByUsername: async () => ok(true),
  deleteVehicleModel: async () => ok(true),

  getRoute: async (id) => mockRoutes.find(r => r.id === id) ?? null,
  // getTestRecord returns [] | [TestRecord] in real backend
  getTestRecord: async (id) => mockTestRecords.find(r => r.id === id) ?? null,
  // getTopIssues returns Array<TopIssueSummary> directly
  getTopIssues: async () => [
    { flag: "Electrical" as IssueFlag, count: BigInt(12) } as TopIssueSummary,
    { flag: "Mechanical" as IssueFlag, count: BigInt(8) } as TopIssueSummary,
    { flag: "Software" as IssueFlag, count: BigInt(7) } as TopIssueSummary,
    { flag: "Performance" as IssueFlag, count: BigInt(5) } as TopIssueSummary,
    { flag: "Safety" as IssueFlag, count: BigInt(3) } as TopIssueSummary,
  ],
  getUserByUsername: async (username) => mockUsers.find(u => u.username === username) ?? null,
  getVehicleModel: async (id) => mockModels.find(m => m.id === id) ?? null,

  // Returns Array directly (no Result wrapper)
  listAllUsers: async () => mockUsers,
  listRoutes: async () => mockRoutes,
  listTestRecords: async () => mockTestRecords,
  listTestRecordsByIssue: async (issueFlag) => mockTestRecords.filter(r => r.issues.some(i => i.flag === issueFlag)),
  listTestRecordsByModel: async () => mockTestRecords.slice(0, 2),
  listTestRecordsByRider: async () => mockTestRecords.slice(0, 2),
  listTestRecordsByRoute: async () => mockTestRecords.slice(0, 3),
  listVehicleModels: async () => mockModels,
  listTrackedVehicleModels: async () => mockModels.filter(m => m.gpsTracked),

  loginWithCredentials: async (username, password) => {
    const user = mockUsers.find(u => u.username === username);
    if (user && password === "Admin123") return ok(user);
    return { __kind__: "err" as const, err: "Invalid username or password" };
  },

  submitTestRecord: async (vehicleModelId, routeId, riderName, rangeStartKm, rangeStopKm, startSoc, stopSoc, topSpeedKmh, avgSpeedKmh, issues, photoUrls) =>
    ok({ id: BigInt(100), vehicleModelId, vehicleModelName: "EV-101", routeId, routeName: "Urban Loop Alpha", riderName, rangeStartKm, rangeStopKm, startSoc: startSoc ?? undefined, stopSoc: stopSoc ?? undefined, topSpeedKmh, avgSpeedKmh, issues, photoUrls: photoUrls ?? [], timestamp: now, createdBy: mockPrincipal }),

  updateUserRoleByUsername: async () => ok(true),
  updateRoute: async (id, name, distanceKm) =>
    ok({ id, name, description: "", distanceKm, createdAt: now }),
  updateVehicleModel: async (id, name, vehicleType, specs, gpsTracked) =>
    ok({ id, name, vehicleType, specs, createdAt: now, gpsTracked }),

  // getRiderRating returns [] | [RiderRating]
  getRiderRating: async (username) => ({
    username,
    aiScore: 3.8,
    aiScoreTimestamp: now,
    aiScoreFactors: {
      totalKm: 1240.5,
      workingDays: BigInt(48),
      issueCount: BigInt(3),
      behaviorScore: 0.82,
    },
    adminRating: BigInt(4),
    adminRatingComment: "Good consistent performance",
    adminRatingTimestamp: now,
  }),

  setAdminRatingForRider: async (username, rating, comment) =>
    ok({
      username,
      adminRating: rating,
      adminRatingComment: comment ?? undefined,
      adminRatingTimestamp: now,
    }),

  recalculateRiderRating: async (username) =>
    ok({
      username,
      aiScore: 4.1,
      aiScoreTimestamp: now,
      aiScoreFactors: {
        totalKm: 1280.0,
        workingDays: BigInt(50),
        issueCount: BigInt(3),
        behaviorScore: 0.86,
      },
    }),

  adminApproveIssue: async (id, _adminUsername) =>
    ok({ ...mockIssueTickets[0], id, status: "Closed" as IssueStatus }),

  // adminListPendingApprovals returns Array<IssueTicket> directly
  adminListPendingApprovals: async () => [mockIssueTickets[0]],

  adminRejectIssue: async (id, _adminUsername, reason) =>
    ok({ ...mockIssueTickets[0], id, status: "Rejected" as IssueStatus, rejectionReason: reason }),

  claimIssue: async (id, technicianId) =>
    ok({ ...mockIssueTickets[2], id, status: "InProgress" as IssueStatus, assignedTechnicianId: technicianId }),

  // getIssueTicket returns [] | [IssueTicket]
  getIssueTicket: async (id) => mockIssueTickets.find(t => t.id === id) ?? null,

  getTechnicianProfile: async (_technicianId) =>
    ok({
      rating: { username: "tech1", totalIssuesClosed: BigInt(12), avgDaysToClose: 2.3, aiScore: 4.1, adminRating: BigInt(4) },
      issueList: [
        { testRecordId: BigInt(4), cost: 1800, flag: "Software" as IssueFlag, description: "Motor controller firmware crash under heavy load", ticketId: BigInt(4), vehicleModel: "EV-104", daysToClose: 2, closedAt: now - BigInt(5) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000), partNumbers: ["FW-MCU-v2.1"], route: "Urban Loop Alpha" },
        { testRecordId: BigInt(98), cost: 3200, flag: "Mechanical" as IssueFlag, description: "Chain drive failure — links broken", ticketId: BigInt(8), vehicleModel: "EV-103", daysToClose: 3, closedAt: now - BigInt(15) * BigInt(24 * 60 * 60) * BigInt(1_000_000_000), partNumbers: ["CHN-4812", "SPR-19T"], route: "Highway Sprint" },
      ],
    }),

  getTechnicianRating: async (_technicianId) =>
    ok({ username: "tech1", totalIssuesClosed: BigInt(12), avgDaysToClose: 2.3, aiScore: 4.1, adminRating: BigInt(4) }),

  // listIssuesByTechnician returns Array<IssueTicketSummary> directly
  listIssuesByTechnician: async (_technicianId) => [mockIssueTickets[1], mockIssueTickets[3]].map(toSummary),

  // listOpenIssues returns Array<IssueTicket> directly
  listOpenIssues: async () => [mockIssueTickets[2], mockIssueTickets[1]],

  adminListAllIssues: async () => mockIssueTickets,

  adminForceReconcile: async (_adminUsername) => ok(BigInt(0)),

  approveIssueClosure: async (id, _adminUsername) =>
    ok({ ...mockIssueTickets[0], id, status: "Closed" as IssueStatus }),

  forceReconcileIssues: async () => BigInt(0),

  // getDailyRunKm returns number directly
  getDailyRunKm: async () => 0,

  getIssuesByStatus: async (status) => mockIssueTickets.filter(t => t.status === status),

  // getOverallTotalKm returns number directly
  getOverallTotalKm: async () => 0,

  // listActionableIssues returns Array<IssueTicket> directly
  listActionableIssues: async () => [mockIssueTickets[2], mockIssueTickets[1]],

  listIssueTickets: async () => mockIssueTickets,

  listIssuesToReview: async () => [mockIssueTickets[0]],

  rejectIssueClosure: async (id, _adminUsername, reason) =>
    ok({ ...mockIssueTickets[0], id, status: "Rejected" as IssueStatus, rejectionReason: reason }),

  setAdminRatingForTechnician: async (_technicianId, _rating) => ok(null),

  // submitIssueClosure(id, technicianId, cost, partNumbers: string, proofUrls, notes)
  submitIssueClosure: async (id, _technicianId, _cost, _partNumbers, proofUrls, _notes) =>
    ok({ ...mockIssueTickets[1], id, status: "PendingApproval" as IssueStatus, workProofUrls: proofUrls, submittedAt: now }),

  submitIssueClosureProof: async (id, _technicianId, workProofUrls, cost, partNumbers) =>
    ok({ ...mockIssueTickets[1], id, status: "PendingApproval" as IssueStatus, workProofUrls, cost: cost ?? undefined, partNumbers, submittedAt: now }),

  getTopIssuesWithDetails: async () => [],
};
