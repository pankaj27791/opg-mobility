import Common "common";

module {
  public type UserRole = {
    #Admin;
    #Rider;
    #Analyst;
    #Technician;
  };

  /// Aggregated factors used when computing the AI score — stored for transparency.
  public type AiScoreFactors = {
    totalKm : Float;
    workingDays : Nat;
    issueCount : Nat;
    behaviorScore : Float;
  };

  /// Shared rating object returned by getRiderRating.
  public type RiderRating = {
    username : Text;
    adminRating : ?Nat;
    adminRatingComment : ?Text;
    adminRatingTimestamp : ?Common.Timestamp;
    aiScore : ?Float;
    aiScoreTimestamp : ?Common.Timestamp;
    aiScoreFactors : ?AiScoreFactors;
  };

  /// Technician rating — focused on issue-closure metrics.
  public type TechnicianRating = {
    username : Text;
    totalIssuesClosed : Nat;
    avgDaysToClose : Float;
    adminRating : ?Nat;
    aiScore : Float;
  };

  public type UserProfile = {
    principal : Principal;
    name : Text;
    role : UserRole;
    createdAt : Common.Timestamp;
    username : ?Text;
    passwordHash : ?Text;
    adminRating : ?Nat;
    adminRatingComment : ?Text;
    adminRatingTimestamp : ?Common.Timestamp;
    aiScore : ?Float;
    aiScoreTimestamp : ?Common.Timestamp;
    aiScoreFactors : ?AiScoreFactors;
    technicianAdminRating : ?Nat;
  };
};
