// Re-export backend types for convenience
export type {
  TestRecord,
  VehicleModel,
  Route,
  UserProfile,
  Issue,
  RiderRating,
  AiScoreFactors,
  RecordId,
  ModelId,
  RouteId,
  Timestamp,
  IssueTicket,
  IssueTicketSummary,
  TechnicianRating,
  TechnicianIssueEntry,
} from "../backend";

export { IssueFlag, IssueStatus, UserRole, VehicleType } from "../backend";

// Technician profile composite type
export interface TechnicianProfile {
  rating: import("../backend").TechnicianRating;
  issueList: import("../backend").TechnicianIssueEntry[];
}

// Extended closure fields — collected on the frontend; persisted once backend supports them
export interface IssueClosureDetails {
  ticketId: string;
  workDescription: string;
  correctiveAction: string;
}

// UI-only types
export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

export interface TopIssue {
  flag: string;
  count: number;
  vehicleId: string;
  description: string;
  timestamp: string;
}

export interface AuthContextType {
  profile: import("../backend").UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  registerWithRole: (
    name: string,
    role: import("../backend").UserRole,
  ) => Promise<void>;
}
