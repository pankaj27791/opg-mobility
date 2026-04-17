import Common "../types/common";
import Types "../types/testing";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Time "mo:core/Time";

module {

  // ── Vehicle Models ──────────────────────────────────────────────────────────

  public func createVehicleModel(
    models : [Types.VehicleModel],
    nextId : Nat,
    name : Text,
    vehicleType : Types.VehicleType,
    specs : Text,
    gpsTracked : Bool,
  ) : (Types.VehicleModel, [Types.VehicleModel]) {
    let model : Types.VehicleModel = {
      id = nextId;
      name;
      vehicleType;
      specs;
      gpsTracked;
      createdAt = Time.now();
    };
    (model, models.concat([model]));
  };

  public func getVehicleModel(models : [Types.VehicleModel], id : Common.ModelId) : ?Types.VehicleModel {
    models.find(func(m) { m.id == id });
  };

  public func listVehicleModels(models : [Types.VehicleModel]) : [Types.VehicleModel] {
    models;
  };

  public func listTrackedVehicleModels(models : [Types.VehicleModel]) : [Types.VehicleModel] {
    models.filter(func(m) { m.gpsTracked });
  };

  public func deleteVehicleModel(models : [Types.VehicleModel], id : Common.ModelId) : [Types.VehicleModel] {
    models.filter(func(m) { m.id != id });
  };

  public func updateVehicleModel(
    models : [Types.VehicleModel],
    id : Common.ModelId,
    name : Text,
    vehicleType : Types.VehicleType,
    specs : Text,
    gpsTracked : Bool,
  ) : (Bool, [Types.VehicleModel]) {
    var found = false;
    let updated = models.map(func(m : Types.VehicleModel) : Types.VehicleModel {
      if (m.id == id) {
        found := true;
        { m with name; vehicleType; specs; gpsTracked };
      } else m;
    });
    (found, updated);
  };

  // ── Routes ──────────────────────────────────────────────────────────────────

  public func createRoute(
    routes : [Types.Route],
    nextId : Nat,
    name : Text,
    description : Text,
    distanceKm : Float,
  ) : (Types.Route, [Types.Route]) {
    let route : Types.Route = {
      id = nextId;
      name;
      description;
      distanceKm;
      createdAt = Time.now();
    };
    (route, routes.concat([route]));
  };

  public func getRoute(routes : [Types.Route], id : Common.RouteId) : ?Types.Route {
    routes.find(func(r) { r.id == id });
  };

  public func listRoutes(routes : [Types.Route]) : [Types.Route] {
    routes;
  };

  public func deleteRoute(routes : [Types.Route], id : Common.RouteId) : [Types.Route] {
    routes.filter(func(r) { r.id != id });
  };

  public func updateRoute(
    routes : [Types.Route],
    id : Common.RouteId,
    name : Text,
    distanceKm : Float,
  ) : (Bool, [Types.Route]) {
    var found = false;
    let updated = routes.map(func(r : Types.Route) : Types.Route {
      if (r.id == id) {
        found := true;
        { r with name; distanceKm };
      } else r;
    });
    (found, updated);
  };

  // ── Test Records ────────────────────────────────────────────────────────────

  public func createTestRecord(
    records : [Types.TestRecord],
    nextId : Nat,
    vehicleModelId : Common.ModelId,
    vehicleModelName : Text,
    routeId : Common.RouteId,
    routeName : Text,
    riderName : Text,
    rangeStartKm : Float,
    rangeStopKm : Float,
    startSoc : ?Float,
    stopSoc : ?Float,
    topSpeedKmh : Float,
    avgSpeedKmh : Float,
    issues : [Types.Issue],
    photoUrls : [Text],
    createdBy : Principal,
    testingMode : ?Types.TestingMode,
    customRoute : ?Text,
    riderWeight : ?Float,
    coRiderWeight : ?Float,
    testPurpose : ?Types.TestPurpose,
    dateOfRide : ?Common.Timestamp,
  ) : (Types.TestRecord, [Types.TestRecord]) {
    let record : Types.TestRecord = {
      id = nextId;
      vehicleModelId;
      vehicleModelName;
      routeId;
      routeName;
      riderName;
      rangeStartKm;
      rangeStopKm;
      startSoc;
      stopSoc;
      topSpeedKmh;
      avgSpeedKmh;
      issues;
      photoUrls;
      timestamp = Time.now();
      createdBy;
      testingMode;
      customRoute;
      riderWeight;
      coRiderWeight;
      testPurpose;
      dateOfRide;
    };
    (record, records.concat([record]));
  };

  public func getTestRecord(records : [Types.TestRecord], id : Common.RecordId) : ?Types.TestRecord {
    records.find(func(r) { r.id == id });
  };

  public func listTestRecords(records : [Types.TestRecord]) : [Types.TestRecord] {
    records;
  };

  public func listTestRecordsByModel(records : [Types.TestRecord], modelId : Common.ModelId) : [Types.TestRecord] {
    records.filter(func(r) { r.vehicleModelId == modelId });
  };

  public func listTestRecordsByRoute(records : [Types.TestRecord], routeId : Common.RouteId) : [Types.TestRecord] {
    records.filter(func(r) { r.routeId == routeId });
  };

  public func listTestRecordsByRider(records : [Types.TestRecord], riderName : Text) : [Types.TestRecord] {
    let lower = riderName.toLower();
    records.filter(func(r) { r.riderName.toLower() == lower });
  };

  public func deleteTestRecord(records : [Types.TestRecord], id : Common.RecordId) : [Types.TestRecord] {
    records.filter(func(r) { r.id != id });
  };

  public func listTestRecordsByIssueFlag(records : [Types.TestRecord], issueFlag : Types.IssueFlag) : [Types.TestRecord] {
    records.filter(func(r) {
      r.issues.find(func(i) { i.flag == issueFlag }) != null
    });
  };

  // ── Analytics ───────────────────────────────────────────────────────────────

  func issueFlagToText(flag : Types.IssueFlag) : Text {
    switch (flag) {
      case (#Mechanical) "Mechanical";
      case (#Electrical) "Electrical";
      case (#Software) "Software";
      case (#Performance) "Performance";
      case (#Safety) "Safety";
      case (#Other) "Other";
    };
  };

  public func getTopIssues(records : [Types.TestRecord], limit : Nat) : [Types.TopIssueSummary] {
    let counts = Map.empty<Text, (Types.IssueFlag, Nat)>();
    records.forEach(func(r) {
      for (issue in r.issues.values()) {
        let key = issueFlagToText(issue.flag);
        let prev = switch (counts.get(key)) {
          case (?(_, n)) n;
          case null 0;
        };
        counts.add(key, (issue.flag, prev + 1));
      };
    });
    let pairs = counts.values().toArray();
    let sorted = pairs.sort(
      func((_, a) : (Types.IssueFlag, Nat), (_, b) : (Types.IssueFlag, Nat)) : { #less; #equal; #greater } {
        if (a > b) #less else if (a < b) #greater else #equal;
      }
    );
    let takeCount = if (sorted.size() <= limit) sorted.size() else limit;
    sorted.sliceToArray(0, takeCount.toInt()).map(
      func((flag, count) : (Types.IssueFlag, Nat)) : Types.TopIssueSummary { { flag; count } }
    );
  };

  public func getTopIssuesWithDetails(records : [Types.TestRecord], limit : Nat) : [Types.TopIssueWithDetails] {
    let summaries = getTopIssues(records, limit);
    summaries.map(func(s : Types.TopIssueSummary) : Types.TopIssueWithDetails {
      let relatedRecords = listTestRecordsByIssueFlag(records, s.flag);
      { flag = s.flag; count = s.count; records = relatedRecords };
    });
  };

  func todayStartNs() : Common.Timestamp {
    let now = Time.now();
    let nsPerDay : Int = 86_400_000_000_000;
    (now / nsPerDay) * nsPerDay;
  };

  public func getDailyRunKm(records : [Types.TestRecord]) : Float {
    let todayStart = todayStartNs();
    let todayEnd = todayStart + 86_400_000_000_000;
    var total : Float = 0.0;
    records.forEach(func(r) {
      let ts : Common.Timestamp = switch (r.dateOfRide) {
        case (?d) d;
        case null r.timestamp;
      };
      if (ts >= todayStart and ts < todayEnd) {
        let km = r.rangeStopKm - r.rangeStartKm;
        if (km > 0.0) { total += km };
      };
    });
    total;
  };

  public func getOverallTotalKm(records : [Types.TestRecord]) : Float {
    var total : Float = 0.0;
    records.forEach(func(r) {
      let km = r.rangeStopKm - r.rangeStartKm;
      if (km > 0.0) { total += km };
    });
    total;
  };

  // ── Rating aggregation helpers ──────────────────────────────────────────────

  public func aggregateRiderStats(
    records : [Types.TestRecord],
    riderName : Text,
  ) : (Float, Nat, Nat, Nat, Float, Float) {
    let lower = riderName.toLower();
    let riderRecords = records.filter(func(r) { r.riderName.toLower() == lower });

    var totalKm : Float = 0.0;
    var issueCount : Nat = 0;
    var totalAvgSpeed : Float = 0.0;
    var topSpeed : Float = 0.0;
    var count : Nat = 0;

    let daySet = Set.empty<Text>();
    let modeSet = Set.empty<Text>();

    riderRecords.forEach(func(r) {
      totalKm += r.rangeStopKm - r.rangeStartKm;
      issueCount += r.issues.size();
      totalAvgSpeed += r.avgSpeedKmh;
      if (r.topSpeedKmh > topSpeed) { topSpeed := r.topSpeedKmh };
      count += 1;

      let ts : Common.Timestamp = switch (r.dateOfRide) {
        case (?d) d;
        case null r.timestamp;
      };
      let dayKey = (ts / 86_400_000_000_000).toText();
      daySet.add(dayKey);

      switch (r.testingMode) {
        case (?#Eco) modeSet.add("Eco");
        case (?#City) modeSet.add("City");
        case (?#Sport) modeSet.add("Sport");
        case (?#Other(_)) modeSet.add("Other");
        case null {};
      };
    });

    let workingDays = daySet.size();
    let modeCount = modeSet.size();
    let avgSpeedAll = if (count == 0) 0.0 else totalAvgSpeed / count.toFloat();

    (totalKm, workingDays, issueCount, modeCount, avgSpeedAll, topSpeed);
  };
};
