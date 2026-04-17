import IssueTypes "../types/issues";
import TestingTypes "../types/testing";
import Set "mo:core/Set";
import Time "mo:core/Time";

module {

  // ── Create tickets from a test record ──────────────────────────────────────

  public func createIssueTickets(
    tickets : [IssueTypes.IssueTicket],
    nextId : Nat,
    record : TestingTypes.TestRecord,
  ) : ([IssueTypes.IssueTicket], Nat) {
    let now = Time.now();
    var counter = nextId;
    var newTickets : [IssueTypes.IssueTicket] = [];
    for (issue in record.issues.values()) {
      counter += 1;
      let ticket : IssueTypes.IssueTicket = {
        id = counter;
        testRecordId = record.id;
        riderId = record.riderName;
        vehicleModel = record.vehicleModelName;
        route = record.routeName;
        flag = issue.flag;
        description = issue.description;
        status = #Open;
        assignedTechnicianId = null;
        workProofUrls = [];
        cost = null;
        partNumbers = [];
        submittedAt = null;
        closedAt = null;
        adminApprovedBy = null;
        adminApprovedAt = null;
        rejectionReason = null;
        workDescription = null;
        correctiveAction = null;
        createdAt = now;
      };
      newTickets := newTickets.concat([ticket]);
    };
    (tickets.concat(newTickets), counter);
  };

  public func listIssueTickets(tickets : [IssueTypes.IssueTicket]) : [IssueTypes.IssueTicket] {
    tickets;
  };

  public func listIssueTicketsByStatus(
    tickets : [IssueTypes.IssueTicket],
    status : IssueTypes.IssueStatus,
  ) : [IssueTypes.IssueTicket] {
    tickets.filter(func(t) { t.status == status });
  };

  public func listActionableIssues(tickets : [IssueTypes.IssueTicket]) : [IssueTypes.IssueTicket] {
    tickets.filter(func(t) {
      t.status == #Open or t.status == #InProgress
    });
  };

  public func listIssueTicketsByTechnician(
    tickets : [IssueTypes.IssueTicket],
    technicianId : Text,
  ) : [IssueTypes.IssueTicket] {
    tickets.filter(func(t) {
      switch (t.assignedTechnicianId) {
        case (?tid) tid == technicianId;
        case null false;
      };
    });
  };

  public func getIssueTicket(
    tickets : [IssueTypes.IssueTicket],
    id : Nat,
  ) : ?IssueTypes.IssueTicket {
    tickets.find(func(t) { t.id == id });
  };

  /// Technician claims an Open ticket → InProgress.
  public func assignIssue(
    tickets : [IssueTypes.IssueTicket],
    id : Nat,
    technicianId : Text,
  ) : { #ok : (IssueTypes.IssueTicket, [IssueTypes.IssueTicket]); #err : Text } {
    var resultTicket : ?IssueTypes.IssueTicket = null;
    var errMsg : ?Text = null;
    let updated = tickets.map(func(t : IssueTypes.IssueTicket) : IssueTypes.IssueTicket {
      if (t.id == id) {
        switch (t.status) {
          case (#Open) {
            let u : IssueTypes.IssueTicket = {
              t with
              status = #InProgress;
              assignedTechnicianId = ?technicianId;
            };
            resultTicket := ?u;
            u;
          };
          case _ {
            errMsg := ?"Ticket is not in Open status";
            t;
          };
        };
      } else t;
    });
    switch (resultTicket) {
      case (?r) #ok(r, updated);
      case null {
        switch (errMsg) {
          case (?m) #err(m);
          case null #err("Ticket not found");
        };
      };
    };
  };

  /// Technician submits closure proof → PendingApproval.
  public func submitClosure(
    tickets : [IssueTypes.IssueTicket],
    id : Nat,
    technicianId : Text,
    workProofUrls : [Text],
    cost : ?Float,
    partNumbers : [Text],
    workDescription : ?Text,
    correctiveAction : ?Text,
  ) : { #ok : (IssueTypes.IssueTicket, [IssueTypes.IssueTicket]); #err : Text } {
    var resultTicket : ?IssueTypes.IssueTicket = null;
    var errMsg : ?Text = null;
    let updated = tickets.map(func(t : IssueTypes.IssueTicket) : IssueTypes.IssueTicket {
      if (t.id == id) {
        switch (t.status) {
          case (#InProgress) {
            switch (t.assignedTechnicianId) {
              case (?tid) {
                if (tid != technicianId) {
                  errMsg := ?"Ticket is not assigned to this technician";
                  t;
                } else {
                  let u : IssueTypes.IssueTicket = {
                    t with
                    status = #PendingApproval;
                    workProofUrls;
                    cost;
                    partNumbers;
                    submittedAt = ?Time.now();
                    workDescription;
                    correctiveAction;
                  };
                  resultTicket := ?u;
                  u;
                };
              };
              case null {
                errMsg := ?"Ticket has no assigned technician";
                t;
              };
            };
          };
          case _ {
            errMsg := ?"Ticket is not in InProgress status";
            t;
          };
        };
      } else t;
    });
    switch (resultTicket) {
      case (?r) #ok(r, updated);
      case null {
        switch (errMsg) {
          case (?m) #err(m);
          case null #err("Ticket not found");
        };
      };
    };
  };

  /// Admin approves a PendingApproval ticket → Closed.
  public func approveIssue(
    tickets : [IssueTypes.IssueTicket],
    id : Nat,
    adminUsername : Text,
  ) : { #ok : (IssueTypes.IssueTicket, [IssueTypes.IssueTicket]); #err : Text } {
    var resultTicket : ?IssueTypes.IssueTicket = null;
    var errMsg : ?Text = null;
    let now = Time.now();
    let updated = tickets.map(func(t : IssueTypes.IssueTicket) : IssueTypes.IssueTicket {
      if (t.id == id) {
        switch (t.status) {
          case (#PendingApproval) {
            let u : IssueTypes.IssueTicket = {
              t with
              status = #Closed;
              closedAt = ?now;
              adminApprovedBy = ?adminUsername;
              adminApprovedAt = ?now;
            };
            resultTicket := ?u;
            u;
          };
          case _ {
            errMsg := ?"Ticket is not in PendingApproval status";
            t;
          };
        };
      } else t;
    });
    switch (resultTicket) {
      case (?r) #ok(r, updated);
      case null {
        switch (errMsg) {
          case (?m) #err(m);
          case null #err("Ticket not found");
        };
      };
    };
  };

  /// Admin rejects a PendingApproval ticket → back to Open.
  public func rejectIssue(
    tickets : [IssueTypes.IssueTicket],
    id : Nat,
    reason : Text,
  ) : { #ok : (IssueTypes.IssueTicket, [IssueTypes.IssueTicket]); #err : Text } {
    var resultTicket : ?IssueTypes.IssueTicket = null;
    var errMsg : ?Text = null;
    let updated = tickets.map(func(t : IssueTypes.IssueTicket) : IssueTypes.IssueTicket {
      if (t.id == id) {
        switch (t.status) {
          case (#PendingApproval) {
            let u : IssueTypes.IssueTicket = {
              t with
              status = #Open;
              assignedTechnicianId = null;
              rejectionReason = ?reason;
              workProofUrls = [];
              cost = null;
              partNumbers = [];
              submittedAt = null;
              workDescription = null;
              correctiveAction = null;
            };
            resultTicket := ?u;
            u;
          };
          case _ {
            errMsg := ?"Ticket is not in PendingApproval status";
            t;
          };
        };
      } else t;
    });
    switch (resultTicket) {
      case (?r) #ok(r, updated);
      case null {
        switch (errMsg) {
          case (?m) #err(m);
          case null #err("Ticket not found");
        };
      };
    };
  };

  /// Aggregate stats for a technician's profile page.
  public func aggregateTechnicianStats(
    tickets : [IssueTypes.IssueTicket],
    technicianId : Text,
  ) : {
    totalClosed : Nat;
    avgDaysToClose : Float;
    issueList : [IssueTypes.TechnicianIssueEntry];
  } {
    let closedTickets = tickets.filter(func(t) {
      t.status == #Closed and
      (switch (t.assignedTechnicianId) {
        case (?tid) tid == technicianId;
        case null false;
      })
    });

    let totalClosed = closedTickets.size();

    let issueList = closedTickets.filterMap(
      func(t : IssueTypes.IssueTicket) : ?IssueTypes.TechnicianIssueEntry {
        switch (t.closedAt) {
          case (?ca) {
            let nanosDiff : Int = ca - t.createdAt;
            let daysToClose : Float = if (nanosDiff <= 0) 0.0
              else nanosDiff.toFloat() / (24.0 * 60.0 * 60.0 * 1_000_000_000.0);
            ?({
              ticketId = t.id;
              testRecordId = t.testRecordId;
              vehicleModel = t.vehicleModel;
              route = t.route;
              flag = t.flag;
              description = t.description;
              closedAt = ca;
              daysToClose;
              cost = t.cost;
              partNumbers = t.partNumbers;
            } : IssueTypes.TechnicianIssueEntry);
          };
          case null null;
        };
      }
    );

    let avgDaysToClose : Float = if (issueList.size() == 0) 0.0 else {
      let total = issueList.foldLeft(0.0, func(acc : Float, e : IssueTypes.TechnicianIssueEntry) : Float { acc + e.daysToClose });
      total / issueList.size().toFloat();
    };

    { totalClosed; avgDaysToClose; issueList };
  };

  public func calculateTechnicianAiScore(
    totalClosed : Nat,
    avgDaysToClose : Float,
    adminRating : ?Nat,
  ) : Float {
    let closedNorm : Float = do {
      let n = totalClosed.toFloat() / 50.0;
      if (n > 1.0) 1.0 else n;
    };

    let speedNorm : Float = if (avgDaysToClose <= 0.0) 1.0 else {
      let n = 1.0 - (avgDaysToClose / 30.0);
      if (n < 0.0) 0.0 else if (n > 1.0) 1.0 else n;
    };

    let raw : Float = switch (adminRating) {
      case null {
        closedNorm * 0.5 + speedNorm * 0.5;
      };
      case (?ar) {
        let adminNorm = (ar.toFloat() - 1.0) / 4.0;
        closedNorm * 0.35 + speedNorm * 0.35 + adminNorm * 0.30;
      };
    };

    let score = 1.0 + raw * 4.0;
    if (score < 1.0) 1.0 else if (score > 5.0) 5.0 else score;
  };

  public func toSummary(ticket : IssueTypes.IssueTicket) : IssueTypes.IssueTicketSummary {
    {
      id = ticket.id;
      testRecordId = ticket.testRecordId;
      riderId = ticket.riderId;
      vehicleModel = ticket.vehicleModel;
      route = ticket.route;
      flag = ticket.flag;
      description = ticket.description;
      status = ticket.status;
      assignedTechnicianId = ticket.assignedTechnicianId;
      cost = ticket.cost;
      partNumbers = ticket.partNumbers;
      createdAt = ticket.createdAt;
      closedAt = ticket.closedAt;
    };
  };

  func dedupKey(recordId : Nat, description : Text) : Text {
    recordId.toText() # "|" # description;
  };

  /// Backfill issue tickets for any test-record issues that have no ticket yet.
  /// Returns (updated tickets, new counter value).
  public func reconcileIssueTickets(
    tickets : [IssueTypes.IssueTicket],
    currentCounter : Nat,
    testRecords : [TestingTypes.TestRecord],
  ) : ([IssueTypes.IssueTicket], Nat) {
    // Build a Set of already-existing (recordId|description) keys
    let existingKeys = Set.empty<Text>();
    tickets.forEach(func(t) {
      existingKeys.add(dedupKey(t.testRecordId, t.description));
    });

    let now = Time.now();
    var counter = currentCounter;
    var result = tickets;

    testRecords.forEach(func(record) {
      if (record.issues.size() == 0) return;
      for (issue in record.issues.values()) {
        let key = dedupKey(record.id, issue.description);
        if (not existingKeys.contains(key)) {
          counter += 1;
          let ticket : IssueTypes.IssueTicket = {
            id = counter;
            testRecordId = record.id;
            riderId = record.riderName;
            vehicleModel = record.vehicleModelName;
            route = record.routeName;
            flag = issue.flag;
            description = issue.description;
            status = #Open;
            assignedTechnicianId = null;
            workProofUrls = [];
            cost = null;
            partNumbers = [];
            submittedAt = null;
            closedAt = null;
            adminApprovedBy = null;
            adminApprovedAt = null;
            rejectionReason = null;
            workDescription = null;
            correctiveAction = null;
            createdAt = now;
          };
          result := result.concat([ticket]);
          existingKeys.add(key);
        };
      };
    });

    (result, counter);
  };
};
