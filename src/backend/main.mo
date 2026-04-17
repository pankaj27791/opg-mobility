import Common "types/common";
import TestingTypes "types/testing";
import IssueTypes "types/issues";
import UserTypes "types/users";
import TestingLib "lib/testing";
import IssueLib "lib/issues";
import UserLib "lib/users";


import Time "mo:core/Time";



actor {

  // ── PERSISTENT STORAGE — survives every upgrade via stable variables ──

  stable var recordsV2 : [TestingTypes.TestRecord] = [];
  stable var modelsV2 : [TestingTypes.VehicleModel] = [];
  stable var routesV2 : [TestingTypes.Route] = [];
  stable var usersV2 : [UserTypes.UserProfile] = [];
  stable var issuesV2 : [IssueTypes.IssueTicket] = [];

  stable var recordCounter : Nat = 0;
  stable var modelCounter : Nat = 0;
  stable var routeCounter : Nat = 0;
  stable var issueCounter : Nat = 0;

  // ── UPGRADE BACKUP VARIABLES ──────────────────────────────────────────────
  // Explicit backup arrays used by preupgrade/postupgrade to guarantee
  // all data survives every canister upgrade without relying solely on the
  // compiler flag. Declared stable so they themselves survive the upgrade.

  stable var _backupRecords : [TestingTypes.TestRecord] = [];
  stable var _backupModels : [TestingTypes.VehicleModel] = [];
  stable var _backupRoutes : [TestingTypes.Route] = [];
  stable var _backupUsers : [UserTypes.UserProfile] = [];
  stable var _backupIssues : [IssueTypes.IssueTicket] = [];
  stable var _backupRecordCounter : Nat = 0;
  stable var _backupModelCounter : Nat = 0;
  stable var _backupRouteCounter : Nat = 0;
  stable var _backupIssueCounter : Nat = 0;

  // ── UPGRADE HOOKS ─────────────────────────────────────────────────────────

  system func preupgrade() {
    _backupRecords := recordsV2;
    _backupModels := modelsV2;
    _backupRoutes := routesV2;
    _backupUsers := usersV2;
    _backupIssues := issuesV2;
    _backupRecordCounter := recordCounter;
    _backupModelCounter := modelCounter;
    _backupRouteCounter := routeCounter;
    _backupIssueCounter := issueCounter;
  };

  system func postupgrade() {
    // Restore from backup if main arrays were reset to empty
    if (recordsV2.size() == 0 and _backupRecords.size() > 0) {
      recordsV2 := _backupRecords;
    };
    if (modelsV2.size() == 0 and _backupModels.size() > 0) {
      modelsV2 := _backupModels;
    };
    if (routesV2.size() == 0 and _backupRoutes.size() > 0) {
      routesV2 := _backupRoutes;
    };
    if (usersV2.size() == 0 and _backupUsers.size() > 0) {
      usersV2 := _backupUsers;
    };
    if (issuesV2.size() == 0 and _backupIssues.size() > 0) {
      issuesV2 := _backupIssues;
    };
    if (recordCounter == 0 and _backupRecordCounter > 0) {
      recordCounter := _backupRecordCounter;
    };
    if (modelCounter == 0 and _backupModelCounter > 0) {
      modelCounter := _backupModelCounter;
    };
    if (routeCounter == 0 and _backupRouteCounter > 0) {
      routeCounter := _backupRouteCounter;
    };
    if (issueCounter == 0 and _backupIssueCounter > 0) {
      issueCounter := _backupIssueCounter;
    };
    // Clear backups after restore to free memory
    _backupRecords := [];
    _backupModels := [];
    _backupRoutes := [];
    _backupUsers := [];
    _backupIssues := [];
    _backupRecordCounter := 0;
    _backupModelCounter := 0;
    _backupRouteCounter := 0;
    _backupIssueCounter := 0;
  };

  // ── STARTUP INITIALIZATION ─────────────────────────────────────────────────

  usersV2 := UserLib.seedDefaultAdmin(usersV2);

  for (r in recordsV2.values()) {
    if (r.id > recordCounter) { recordCounter := r.id };
  };
  for (m in modelsV2.values()) {
    if (m.id > modelCounter) { modelCounter := m.id };
  };
  for (r in routesV2.values()) {
    if (r.id > routeCounter) { routeCounter := r.id };
  };
  for (t in issuesV2.values()) {
    if (t.id > issueCounter) { issueCounter := t.id };
  };

  // Wrap in do-block to prevent let-bindings from becoming actor fields
  do {
    let (tickets, counter) = IssueLib.reconcileIssueTickets(issuesV2, issueCounter, recordsV2);
    issuesV2 := tickets;
    issueCounter := counter;
  };

  // ── INTERNAL HELPERS ──────────────────────────────────────────────────────

  func isUsernameAuthorized(username : Text) : Bool {
    switch (UserLib.getUserByUsername(usersV2, username)) {
      case (?u) u.role == #Technician or u.role == #Admin;
      case null false;
    };
  };

  func isUsernameAdmin(username : Text) : Bool {
    switch (UserLib.getUserByUsername(usersV2, username)) {
      case (?u) u.role == #Admin;
      case null false;
    };
  };

  func triggerRatingRecalc(riderName : Text) {
    let (totalKm, workingDays, issueCount, modeCount, avgSpeedAll, topSpeedAll) =
      TestingLib.aggregateRiderStats(recordsV2, riderName);
    switch (UserLib.recalculateRating(usersV2, riderName, totalKm, workingDays, issueCount, modeCount, avgSpeedAll, topSpeedAll)) {
      case (#ok(_, updated)) { usersV2 := updated };
      case (#err(_)) {};
    };
  };

  // ── VEHICLE MODELS ────────────────────────────────────────────────────────

  public shared func addVehicleModel(
    name : Text,
    vehicleType : TestingTypes.VehicleType,
    specs : Text,
    gpsTracked : Bool,
  ) : async { #ok : TestingTypes.VehicleModel; #err : Text } {
    modelCounter += 1;
    do {
      let (model, updated) = TestingLib.createVehicleModel(modelsV2, modelCounter, name, vehicleType, specs, gpsTracked);
      modelsV2 := updated;
      #ok(model);
    };
  };

  public query func getVehicleModel(id : Common.ModelId) : async ?TestingTypes.VehicleModel {
    TestingLib.getVehicleModel(modelsV2, id);
  };

  public query func listVehicleModels() : async [TestingTypes.VehicleModel] {
    TestingLib.listVehicleModels(modelsV2);
  };

  public query func listTrackedVehicleModels() : async [TestingTypes.VehicleModel] {
    TestingLib.listTrackedVehicleModels(modelsV2);
  };

  public shared func deleteVehicleModel(id : Common.ModelId) : async { #ok : Bool; #err : Text } {
    let before = modelsV2.size();
    modelsV2 := TestingLib.deleteVehicleModel(modelsV2, id);
    #ok(modelsV2.size() < before);
  };

  public shared func updateVehicleModel(
    id : Common.ModelId,
    name : Text,
    vehicleType : TestingTypes.VehicleType,
    specs : Text,
    gpsTracked : Bool,
  ) : async { #ok : TestingTypes.VehicleModel; #err : Text } {
    do {
      let (found, updated) = TestingLib.updateVehicleModel(modelsV2, id, name, vehicleType, specs, gpsTracked);
      if (not found) return #err("Vehicle model not found");
      modelsV2 := updated;
    };
    switch (TestingLib.getVehicleModel(modelsV2, id)) {
      case (?m) #ok(m);
      case null #err("Vehicle model not found after update");
    };
  };

  // ── ROUTES ────────────────────────────────────────────────────────────────

  public shared func addRoute(
    name : Text,
    description : Text,
    distanceKm : Float,
  ) : async { #ok : TestingTypes.Route; #err : Text } {
    routeCounter += 1;
    do {
      let (route, updated) = TestingLib.createRoute(routesV2, routeCounter, name, description, distanceKm);
      routesV2 := updated;
      #ok(route);
    };
  };

  public query func getRoute(id : Common.RouteId) : async ?TestingTypes.Route {
    TestingLib.getRoute(routesV2, id);
  };

  public query func listRoutes() : async [TestingTypes.Route] {
    TestingLib.listRoutes(routesV2);
  };

  public shared func deleteRoute(id : Common.RouteId) : async { #ok : Bool; #err : Text } {
    let before = routesV2.size();
    routesV2 := TestingLib.deleteRoute(routesV2, id);
    #ok(routesV2.size() < before);
  };

  public shared func updateRoute(
    id : Common.RouteId,
    name : Text,
    distanceKm : Float,
  ) : async { #ok : TestingTypes.Route; #err : Text } {
    do {
      let (found, updated) = TestingLib.updateRoute(routesV2, id, name, distanceKm);
      if (not found) return #err("Route not found");
      routesV2 := updated;
    };
    switch (TestingLib.getRoute(routesV2, id)) {
      case (?r) #ok(r);
      case null #err("Route not found after update");
    };
  };

  // ── TEST RECORDS ──────────────────────────────────────────────────────────

  public shared ({ caller }) func submitTestRecord(
    vehicleModelId : Common.ModelId,
    routeId : Common.RouteId,
    riderName : Text,
    rangeStartKm : Float,
    rangeStopKm : Float,
    startSoc : ?Float,
    stopSoc : ?Float,
    topSpeedKmh : Float,
    avgSpeedKmh : Float,
    issues : [TestingTypes.Issue],
    photoUrls : ?[Text],
    testingMode : ?TestingTypes.TestingMode,
    customRoute : ?Text,
    riderWeight : ?Float,
    coRiderWeight : ?Float,
    testPurpose : ?TestingTypes.TestPurpose,
    dateOfRide : ?Int,
  ) : async { #ok : TestingTypes.TestRecord; #err : Text } {
    let modelName = switch (TestingLib.getVehicleModel(modelsV2, vehicleModelId)) {
      case (?m) m.name;
      case null return #err("Vehicle model not found");
    };
    let routeName = switch (TestingLib.getRoute(routesV2, routeId)) {
      case (?r) r.name;
      case null return #err("Route not found");
    };
    let photos = switch (photoUrls) { case (?p) p; case null [] };
    let rideTs : ?Common.Timestamp = switch (dateOfRide) {
      case (?ms) ?(ms * 1_000_000);
      case null ?Time.now();
    };
    recordCounter += 1;
    do {
      let (record, updatedRecords) = TestingLib.createTestRecord(
        recordsV2, recordCounter,
        vehicleModelId, modelName, routeId, routeName,
        riderName, rangeStartKm, rangeStopKm,
        startSoc, stopSoc, topSpeedKmh, avgSpeedKmh,
        issues, photos, caller,
        testingMode, customRoute, riderWeight, coRiderWeight, testPurpose, rideTs,
      );
      recordsV2 := updatedRecords;
      do {
        let (updatedTickets, newCounter) = IssueLib.createIssueTickets(issuesV2, issueCounter, record);
        issuesV2 := updatedTickets;
        issueCounter := newCounter;
      };
      triggerRatingRecalc(riderName);
      #ok(record);
    };
  };

  public shared ({ caller }) func adminCreateTestRecord(
    vehicleModelId : Common.ModelId,
    routeId : Common.RouteId,
    riderName : Text,
    rangeStartKm : Float,
    rangeStopKm : Float,
    startSoc : ?Float,
    stopSoc : ?Float,
    topSpeedKmh : Float,
    avgSpeedKmh : Float,
    issues : [TestingTypes.Issue],
    photoUrls : ?[Text],
    testingMode : ?TestingTypes.TestingMode,
    customRoute : ?Text,
    riderWeight : ?Float,
    coRiderWeight : ?Float,
    testPurpose : ?TestingTypes.TestPurpose,
    dateOfRide : ?Int,
  ) : async { #ok : TestingTypes.TestRecord; #err : Text } {
    let modelName = switch (TestingLib.getVehicleModel(modelsV2, vehicleModelId)) {
      case (?m) m.name;
      case null return #err("Vehicle model not found");
    };
    let routeName = switch (TestingLib.getRoute(routesV2, routeId)) {
      case (?r) r.name;
      case null return #err("Route not found");
    };
    let photos = switch (photoUrls) { case (?p) p; case null [] };
    let rideTs : ?Common.Timestamp = switch (dateOfRide) {
      case (?ms) ?(ms * 1_000_000);
      case null ?Time.now();
    };
    recordCounter += 1;
    do {
      let (record, updatedRecords) = TestingLib.createTestRecord(
        recordsV2, recordCounter,
        vehicleModelId, modelName, routeId, routeName,
        riderName, rangeStartKm, rangeStopKm,
        startSoc, stopSoc, topSpeedKmh, avgSpeedKmh,
        issues, photos, caller,
        testingMode, customRoute, riderWeight, coRiderWeight, testPurpose, rideTs,
      );
      recordsV2 := updatedRecords;
      do {
        let (updatedTickets, newCounter) = IssueLib.createIssueTickets(issuesV2, issueCounter, record);
        issuesV2 := updatedTickets;
        issueCounter := newCounter;
      };
      #ok(record);
    };
  };

  public query func getTestRecord(id : Common.RecordId) : async ?TestingTypes.TestRecord {
    TestingLib.getTestRecord(recordsV2, id);
  };

  public query func listTestRecords() : async [TestingTypes.TestRecord] {
    TestingLib.listTestRecords(recordsV2);
  };

  public query func listTestRecordsByModel(modelId : Common.ModelId) : async [TestingTypes.TestRecord] {
    TestingLib.listTestRecordsByModel(recordsV2, modelId);
  };

  public query func listTestRecordsByRoute(routeId : Common.RouteId) : async [TestingTypes.TestRecord] {
    TestingLib.listTestRecordsByRoute(recordsV2, routeId);
  };

  public query func listTestRecordsByRider(riderName : Text) : async [TestingTypes.TestRecord] {
    TestingLib.listTestRecordsByRider(recordsV2, riderName);
  };

  public query func listTestRecordsByIssue(issueFlag : TestingTypes.IssueFlag) : async [TestingTypes.TestRecord] {
    TestingLib.listTestRecordsByIssueFlag(recordsV2, issueFlag);
  };

  public shared func deleteTestRecord(id : Common.RecordId) : async { #ok : Bool; #err : Text } {
    let before = recordsV2.size();
    recordsV2 := TestingLib.deleteTestRecord(recordsV2, id);
    #ok(recordsV2.size() < before);
  };

  // ── ANALYTICS ────────────────────────────────────────────────────────────

  public query func getTopIssues(limit : Nat) : async [TestingTypes.TopIssueSummary] {
    TestingLib.getTopIssues(recordsV2, limit);
  };

  public query func getTopIssuesWithDetails(limit : Nat) : async [TestingTypes.TopIssueWithDetails] {
    TestingLib.getTopIssuesWithDetails(recordsV2, limit);
  };

  public query func getDailyRunKm() : async Float {
    TestingLib.getDailyRunKm(recordsV2);
  };

  public query func getOverallTotalKm() : async Float {
    TestingLib.getOverallTotalKm(recordsV2);
  };

  // ── USERS ─────────────────────────────────────────────────────────────────

  public shared func createUserByAdmin(
    username : Text,
    password : Text,
    name : Text,
    role : UserTypes.UserRole,
  ) : async { #ok : UserTypes.UserProfile; #err : Text } {
    switch (UserLib.createUserByUsername(usersV2, username, password, name, role)) {
      case (#ok(profile, updated)) {
        usersV2 := updated;
        #ok(profile);
      };
      case (#err(e)) #err(e);
    };
  };

  public func loginWithCredentials(username : Text, password : Text) : async { #ok : UserTypes.UserProfile; #err : Text } {
    UserLib.loginWithCredentials(usersV2, username, password);
  };

  public query func getUserByUsername(username : Text) : async ?UserTypes.UserProfile {
    UserLib.getUserByUsername(usersV2, username);
  };

  public query func listAllUsers() : async [UserTypes.UserProfile] {
    UserLib.listUsers(usersV2);
  };

  public shared func updateUserRoleByUsername(
    username : Text,
    newRole : UserTypes.UserRole,
  ) : async { #ok : Bool; #err : Text } {
    do {
      let (found, updated) = UserLib.updateUserRoleByUsername(usersV2, username, newRole);
      if (found) { usersV2 := updated };
      #ok(found);
    };
  };

  public shared func deleteUserByUsername(username : Text) : async { #ok : Bool; #err : Text } {
    let before = usersV2.size();
    usersV2 := UserLib.deleteUserByUsername(usersV2, username);
    #ok(usersV2.size() < before);
  };

  public func changePassword(
    username : Text,
    currentPassword : Text,
    newPassword : Text,
  ) : async { #ok; #err : Text } {
    switch (UserLib.changePassword(usersV2, username, currentPassword, newPassword)) {
      case (#ok(updated)) {
        usersV2 := updated;
        #ok;
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func adminChangePassword(
    username : Text,
    newPassword : Text,
  ) : async { #ok; #err : Text } {
    switch (UserLib.adminChangePassword(usersV2, username, newPassword)) {
      case (#ok(updated)) {
        usersV2 := updated;
        #ok;
      };
      case (#err(e)) #err(e);
    };
  };

  // ── RIDER RATING ──────────────────────────────────────────────────────────

  public shared func setAdminRatingForRider(
    username : Text,
    rating : Nat,
    comment : ?Text,
  ) : async { #ok : UserTypes.RiderRating; #err : Text } {
    let (totalKm, workingDays, issueCount, modeCount, avgSpeedAll, topSpeedAll) =
      TestingLib.aggregateRiderStats(recordsV2, username);
    switch (UserLib.setAdminRating(
      usersV2, username, rating, comment,
      totalKm, workingDays, issueCount,
      modeCount, avgSpeedAll, topSpeedAll,
    )) {
      case (#ok(riderRating, updated)) {
        usersV2 := updated;
        #ok(riderRating);
      };
      case (#err(e)) #err(e);
    };
  };

  public query func getRiderRating(username : Text) : async ?UserTypes.RiderRating {
    UserLib.getRiderRating(usersV2, username);
  };

  public shared func recalculateRiderRating(username : Text) : async { #ok : UserTypes.RiderRating; #err : Text } {
    let (totalKm, workingDays, issueCount, modeCount, avgSpeedAll, topSpeedAll) =
      TestingLib.aggregateRiderStats(recordsV2, username);
    switch (UserLib.recalculateRating(usersV2, username, totalKm, workingDays, issueCount, modeCount, avgSpeedAll, topSpeedAll)) {
      case (#ok(riderRating, updated)) {
        usersV2 := updated;
        #ok(riderRating);
      };
      case (#err(e)) #err(e);
    };
  };

  // ── ISSUE TICKETS ─────────────────────────────────────────────────────────

  public query func listOpenIssues() : async [IssueTypes.IssueTicket] {
    IssueLib.listIssueTicketsByStatus(issuesV2, #Open);
  };

  public query func listActionableIssues() : async [IssueTypes.IssueTicket] {
    IssueLib.listActionableIssues(issuesV2);
  };

  public query func listIssueTickets() : async [IssueTypes.IssueTicket] {
    IssueLib.listIssueTickets(issuesV2);
  };

  public query func adminListAllIssues() : async [IssueTypes.IssueTicket] {
    IssueLib.listIssueTickets(issuesV2);
  };

  public query func getIssuesByStatus(status : IssueTypes.IssueStatus) : async [IssueTypes.IssueTicket] {
    IssueLib.listIssueTicketsByStatus(issuesV2, status);
  };

  public query func listIssuesByTechnician(technicianId : Text) : async [IssueTypes.IssueTicketSummary] {
    let myTickets = IssueLib.listIssueTicketsByTechnician(issuesV2, technicianId);
    myTickets.map(func(t : IssueTypes.IssueTicket) : IssueTypes.IssueTicketSummary { IssueLib.toSummary(t) });
  };

  public query func listIssuesToReview() : async [IssueTypes.IssueTicket] {
    IssueLib.listIssueTicketsByStatus(issuesV2, #PendingApproval);
  };

  public query func adminListPendingApprovals() : async [IssueTypes.IssueTicket] {
    IssueLib.listIssueTicketsByStatus(issuesV2, #PendingApproval);
  };

  public query func getIssueTicket(id : Nat) : async ?IssueTypes.IssueTicket {
    IssueLib.getIssueTicket(issuesV2, id);
  };

  public shared func claimIssue(id : Nat, technicianId : Text) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAuthorized(technicianId)) {
      return #err("Unauthorized: Technician or Admin role required");
    };
    switch (IssueLib.assignIssue(issuesV2, id, technicianId)) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func submitIssueClosure(
    id : Nat,
    technicianId : Text,
    cost : Float,
    partNumbers : Text,
    proofUrls : [Text],
    notes : Text,
    workDescription : ?Text,
    correctiveAction : ?Text,
  ) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAuthorized(technicianId)) {
      return #err("Unauthorized: Technician or Admin role required");
    };
    ignore notes;
    let parts : [Text] = if (partNumbers == "") [] else [partNumbers];
    switch (IssueLib.submitClosure(
      issuesV2, id, technicianId, proofUrls, ?(cost), parts, workDescription, correctiveAction,
    )) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func submitIssueClosureProof(
    id : Nat,
    technicianId : Text,
    workProofUrls : [Text],
    cost : ?Float,
    partNumbers : [Text],
    workDescription : ?Text,
    correctiveAction : ?Text,
  ) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAuthorized(technicianId)) {
      return #err("Unauthorized: Technician or Admin role required");
    };
    switch (IssueLib.submitClosure(issuesV2, id, technicianId, workProofUrls, cost, partNumbers, workDescription, correctiveAction)) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func approveIssueClosure(id : Nat, adminUsername : Text) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAdmin(adminUsername)) {
      return #err("Unauthorized: Admin role required");
    };
    switch (IssueLib.approveIssue(issuesV2, id, adminUsername)) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func adminApproveIssue(id : Nat, adminUsername : Text) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAdmin(adminUsername)) {
      return #err("Unauthorized: Admin role required");
    };
    switch (IssueLib.approveIssue(issuesV2, id, adminUsername)) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func rejectIssueClosure(id : Nat, adminUsername : Text, reason : Text) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAdmin(adminUsername)) {
      return #err("Unauthorized: Admin role required");
    };
    switch (IssueLib.rejectIssue(issuesV2, id, reason)) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func adminRejectIssue(id : Nat, adminUsername : Text, reason : Text) : async { #ok : IssueTypes.IssueTicket; #err : Text } {
    if (not isUsernameAdmin(adminUsername)) {
      return #err("Unauthorized: Admin role required");
    };
    switch (IssueLib.rejectIssue(issuesV2, id, reason)) {
      case (#ok(ticket, updated)) {
        issuesV2 := updated;
        #ok(ticket);
      };
      case (#err(e)) #err(e);
    };
  };

  public shared func forceReconcileIssues() : async Nat {
    let countBefore = issuesV2.size();
    do {
      let (updated, newCounter) = IssueLib.reconcileIssueTickets(issuesV2, issueCounter, recordsV2);
      issuesV2 := updated;
      issueCounter := newCounter;
    };
    issuesV2.size() - countBefore;
  };

  public shared func adminForceReconcile(adminUsername : Text) : async { #ok : Nat; #err : Text } {
    if (not isUsernameAdmin(adminUsername)) {
      return #err("Unauthorized: Admin role required");
    };
    let countBefore = issuesV2.size();
    do {
      let (updated, newCounter) = IssueLib.reconcileIssueTickets(issuesV2, issueCounter, recordsV2);
      issuesV2 := updated;
      issueCounter := newCounter;
    };
    #ok(issuesV2.size() - countBefore);
  };

  // ── TECHNICIAN PROFILE & RATING ───────────────────────────────────────────

  public query func getTechnicianProfile(technicianId : Text) : async {
    #ok : {
      rating : IssueTypes.TechnicianRating;
      issueList : [IssueTypes.TechnicianIssueEntry];
    };
    #err : Text;
  } {
    let stats = IssueLib.aggregateTechnicianStats(issuesV2, technicianId);
    let adminRating : ?Nat = switch (UserLib.getUserByUsername(usersV2, technicianId)) {
      case (?u) u.technicianAdminRating;
      case null null;
    };
    let aiScore = IssueLib.calculateTechnicianAiScore(
      stats.totalClosed,
      stats.avgDaysToClose,
      adminRating,
    );
    let rating : IssueTypes.TechnicianRating = {
      username = technicianId;
      totalIssuesClosed = stats.totalClosed;
      avgDaysToClose = stats.avgDaysToClose;
      adminRating;
      aiScore;
    };
    #ok({ rating; issueList = stats.issueList });
  };

  public shared func setAdminRatingForTechnician(
    technicianId : Text,
    rating : Nat,
  ) : async { #ok : (); #err : Text } {
    switch (UserLib.setTechnicianAdminRating(usersV2, technicianId, rating)) {
      case (#ok(updated)) {
        usersV2 := updated;
        #ok(());
      };
      case (#err(e)) #err(e);
    };
  };

  public query func getTechnicianRating(technicianId : Text) : async { #ok : IssueTypes.TechnicianRating; #err : Text } {
    let stats = IssueLib.aggregateTechnicianStats(issuesV2, technicianId);
    let adminRating : ?Nat = switch (UserLib.getUserByUsername(usersV2, technicianId)) {
      case (?u) u.technicianAdminRating;
      case null null;
    };
    let aiScore = IssueLib.calculateTechnicianAiScore(
      stats.totalClosed,
      stats.avgDaysToClose,
      adminRating,
    );
    #ok({
      username = technicianId;
      totalIssuesClosed = stats.totalClosed;
      avgDaysToClose = stats.avgDaysToClose;
      adminRating;
      aiScore;
    });
  };
};
