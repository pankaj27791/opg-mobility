import Common "common";
import TestingTypes "testing";

module {
  /// Lifecycle status of an issue ticket.
  public type IssueStatus = {
    #Open;
    #InProgress;
    #PendingApproval;
    #Closed;
    #Rejected;
  };

  /// Full issue ticket — one ticket per Issue reported in a TestRecord.
  public type IssueTicket = {
    id : Nat;
    testRecordId : Common.RecordId;
    riderId : Text;
    vehicleModel : Text;
    route : Text;
    flag : TestingTypes.IssueFlag;
    description : Text;
    status : IssueStatus;
    assignedTechnicianId : ?Text;
    workProofUrls : [Text];
    cost : ?Float;
    partNumbers : [Text];
    submittedAt : ?Common.Timestamp;
    closedAt : ?Common.Timestamp;
    adminApprovedBy : ?Text;
    adminApprovedAt : ?Common.Timestamp;
    rejectionReason : ?Text;
    workDescription : ?Text;
    correctiveAction : ?Text;
    createdAt : Common.Timestamp;
  };

  /// Lightweight summary for list views.
  public type IssueTicketSummary = {
    id : Nat;
    testRecordId : Common.RecordId;
    riderId : Text;
    vehicleModel : Text;
    route : Text;
    flag : TestingTypes.IssueFlag;
    description : Text;
    status : IssueStatus;
    assignedTechnicianId : ?Text;
    cost : ?Float;
    partNumbers : [Text];
    createdAt : Common.Timestamp;
    closedAt : ?Common.Timestamp;
  };

  /// Aggregated rating for a technician.
  public type TechnicianRating = {
    username : Text;
    totalIssuesClosed : Nat;
    avgDaysToClose : Float;
    adminRating : ?Nat;
    aiScore : Float;
  };

  /// Per-issue entry shown on a technician profile.
  public type TechnicianIssueEntry = {
    ticketId : Nat;
    testRecordId : Common.RecordId;
    vehicleModel : Text;
    route : Text;
    flag : TestingTypes.IssueFlag;
    description : Text;
    closedAt : Common.Timestamp;
    daysToClose : Float;
    cost : ?Float;
    partNumbers : [Text];
  };
};
