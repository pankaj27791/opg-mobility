import Types "../types/users";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

module {

  // ── Username/password-based user management ───────────────────────────────

  public func createUserByUsername(
    users : [Types.UserProfile],
    username : Text,
    password : Text,
    name : Text,
    role : Types.UserRole,
  ) : { #ok : (Types.UserProfile, [Types.UserProfile]); #err : Text } {
    let lowerUsername = username.toLower();
    let exists = users.find(func(u) {
      switch (u.username) {
        case (?un) un.toLower() == lowerUsername;
        case null false;
      };
    });
    switch (exists) {
      case (?_) return #err("Username already exists");
      case null {};
    };
    let profile : Types.UserProfile = {
      principal = Principal.anonymous();
      name;
      role;
      createdAt = Time.now();
      username = ?username;
      passwordHash = ?password;
      adminRating = null;
      adminRatingComment = null;
      adminRatingTimestamp = null;
      aiScore = null;
      aiScoreTimestamp = null;
      aiScoreFactors = null;
      technicianAdminRating = null;
    };
    #ok(profile, users.concat([profile]));
  };

  public func loginWithCredentials(
    users : [Types.UserProfile],
    username : Text,
    password : Text,
  ) : { #ok : Types.UserProfile; #err : Text } {
    let lowerUsername = username.toLower();
    let found = users.find(func(u) {
      switch (u.username) {
        case (?un) un.toLower() == lowerUsername;
        case null false;
      };
    });
    switch (found) {
      case null #err("Invalid username or password");
      case (?u) {
        switch (u.passwordHash) {
          case null #err("Invalid username or password");
          case (?hash) {
            if (hash == password) #ok(u)
            else #err("Invalid username or password");
          };
        };
      };
    };
  };

  public func getUserByUsername(
    users : [Types.UserProfile],
    username : Text,
  ) : ?Types.UserProfile {
    let lowerUsername = username.toLower();
    users.find(func(u) {
      switch (u.username) {
        case (?un) un.toLower() == lowerUsername;
        case null false;
      };
    });
  };

  public func listUsers(users : [Types.UserProfile]) : [Types.UserProfile] {
    users;
  };

  public func updateUserRoleByUsername(
    users : [Types.UserProfile],
    username : Text,
    newRole : Types.UserRole,
  ) : (Bool, [Types.UserProfile]) {
    let lowerUsername = username.toLower();
    var found = false;
    let updated = users.map(func(u : Types.UserProfile) : Types.UserProfile {
      switch (u.username) {
        case (?un) {
          if (un.toLower() == lowerUsername) {
            found := true;
            { u with role = newRole };
          } else u;
        };
        case null u;
      };
    });
    (found, updated);
  };

  public func deleteUserByUsername(
    users : [Types.UserProfile],
    username : Text,
  ) : [Types.UserProfile] {
    let lowerUsername = username.toLower();
    users.filter(func(u) {
      switch (u.username) {
        case (?un) un.toLower() != lowerUsername;
        case null true;
      };
    });
  };

  public func changePassword(
    users : [Types.UserProfile],
    username : Text,
    currentPassword : Text,
    newPassword : Text,
  ) : { #ok : [Types.UserProfile]; #err : Text } {
    let lowerUsername = username.toLower();
    let found = users.find(func(u) {
      switch (u.username) {
        case (?un) un.toLower() == lowerUsername;
        case null false;
      };
    });
    switch (found) {
      case null #err("User not found");
      case (?u) {
        switch (u.passwordHash) {
          case null #err("User has no password set");
          case (?hash) {
            if (hash != currentPassword) return #err("Current password is incorrect");
            let updated = users.map(func(p : Types.UserProfile) : Types.UserProfile {
              switch (p.username) {
                case (?un) {
                  if (un.toLower() == lowerUsername) { { p with passwordHash = ?newPassword } }
                  else p;
                };
                case null p;
              };
            });
            #ok(updated);
          };
        };
      };
    };
  };

  public func adminChangePassword(
    users : [Types.UserProfile],
    username : Text,
    newPassword : Text,
  ) : { #ok : [Types.UserProfile]; #err : Text } {
    let lowerUsername = username.toLower();
    var found = false;
    let updated = users.map(func(u : Types.UserProfile) : Types.UserProfile {
      switch (u.username) {
        case (?un) {
          if (un.toLower() == lowerUsername) {
            found := true;
            { u with passwordHash = ?newPassword };
          } else u;
        };
        case null u;
      };
    });
    if (not found) #err("User not found")
    else #ok(updated);
  };

  public func seedDefaultAdmin(users : [Types.UserProfile]) : [Types.UserProfile] {
    let adminExists = switch (getUserByUsername(users, "Admin")) {
      case (?_) true;
      case null false;
    };
    if (not adminExists) {
      let profile : Types.UserProfile = {
        principal = Principal.anonymous();
        name = "Admin";
        role = #Admin;
        createdAt = Time.now();
        username = ?"Admin";
        passwordHash = ?"Admin123";
        adminRating = null;
        adminRatingComment = null;
        adminRatingTimestamp = null;
        aiScore = null;
        aiScoreTimestamp = null;
        aiScoreFactors = null;
        technicianAdminRating = null;
      };
      users.concat([profile]);
    } else users;
  };

  // ── Rating helpers ──────────────────────────────────────────────────────────

  func normalise(value : Float, ref : Float) : Float {
    if (ref <= 0.0) return 0.0;
    let n = value / ref;
    if (n > 1.0) 1.0 else n;
  };

  public func calculateAiScore(
    totalKm : Float,
    workingDays : Nat,
    issueCount : Nat,
    behaviorScore : Float,
    adminRatingOpt : ?Nat,
  ) : Float {
    let kmNorm       = normalise(totalKm, 5000.0);
    let daysNorm     = normalise(workingDays.toFloat(), 100.0);
    let issueNorm    = 1.0 - normalise(issueCount.toFloat(), 50.0);
    let behaviorNorm = if (behaviorScore < 0.0) 0.0 else if (behaviorScore > 1.0) 1.0 else behaviorScore;

    let raw : Float = switch (adminRatingOpt) {
      case null {
        kmNorm * 0.35 + daysNorm * 0.35 + issueNorm * 0.20 + behaviorNorm * 0.10
      };
      case (?ar) {
        let adminNorm = (ar.toFloat() - 1.0) / 4.0;
        kmNorm * 0.25 + daysNorm * 0.25 + issueNorm * 0.20 + adminNorm * 0.20 + behaviorNorm * 0.10
      };
    };

    let score = 1.0 + raw * 4.0;
    if (score < 1.0) 1.0 else if (score > 5.0) 5.0 else score;
  };

  public func computeBehaviorScore(modeCount : Nat, avgSpeed : Float, topSpeed : Float) : Float {
    let varietyScore = normalise(modeCount.toFloat(), 4.0);
    let speedRatio = if (topSpeed <= 0.0) 0.5 else {
      let r = avgSpeed / topSpeed;
      if (r > 1.0) 1.0 else r;
    };
    varietyScore * 0.6 + speedRatio * 0.4;
  };

  public func setAdminRating(
    users : [Types.UserProfile],
    username : Text,
    rating : Nat,
    comment : ?Text,
    totalKm : Float,
    workingDays : Nat,
    issueCount : Nat,
    modeCount : Nat,
    avgSpeedAll : Float,
    topSpeedAll : Float,
  ) : { #ok : (Types.RiderRating, [Types.UserProfile]); #err : Text } {
    if (rating < 1 or rating > 5) return #err("Rating must be between 1 and 5");
    let lowerUsername = username.toLower();
    var resultOpt : ?Types.RiderRating = null;
    var found = false;
    let updated = users.map(func(u : Types.UserProfile) : Types.UserProfile {
      switch (u.username) {
        case (?un) {
          if (un.toLower() == lowerUsername) {
            found := true;
            let bScore = computeBehaviorScore(modeCount, avgSpeedAll, topSpeedAll);
            let factors : Types.AiScoreFactors = {
              totalKm;
              workingDays;
              issueCount;
              behaviorScore = bScore;
            };
            let score = calculateAiScore(totalKm, workingDays, issueCount, bScore, ?rating);
            let now = Time.now();
            let updated : Types.UserProfile = {
              u with
              adminRating = ?rating;
              adminRatingComment = comment;
              adminRatingTimestamp = ?now;
              aiScore = ?score;
              aiScoreTimestamp = ?now;
              aiScoreFactors = ?factors;
            };
            resultOpt := ?{
              username = un;
              adminRating = ?rating;
              adminRatingComment = comment;
              adminRatingTimestamp = ?now;
              aiScore = ?score;
              aiScoreTimestamp = ?now;
              aiScoreFactors = ?factors;
            };
            updated;
          } else u;
        };
        case null u;
      };
    });
    if (not found) return #err("User not found");
    switch (resultOpt) {
      case (?r) #ok(r, updated);
      case null #err("User not found");
    };
  };

  public func recalculateRating(
    users : [Types.UserProfile],
    username : Text,
    totalKm : Float,
    workingDays : Nat,
    issueCount : Nat,
    modeCount : Nat,
    avgSpeedAll : Float,
    topSpeedAll : Float,
  ) : { #ok : (Types.RiderRating, [Types.UserProfile]); #err : Text } {
    let lowerUsername = username.toLower();
    var resultOpt : ?Types.RiderRating = null;
    var found = false;
    let updated = users.map(func(u : Types.UserProfile) : Types.UserProfile {
      switch (u.username) {
        case (?un) {
          if (un.toLower() == lowerUsername) {
            found := true;
            let bScore = computeBehaviorScore(modeCount, avgSpeedAll, topSpeedAll);
            let factors : Types.AiScoreFactors = {
              totalKm;
              workingDays;
              issueCount;
              behaviorScore = bScore;
            };
            let score = calculateAiScore(totalKm, workingDays, issueCount, bScore, u.adminRating);
            let now = Time.now();
            let updatedUser : Types.UserProfile = {
              u with
              aiScore = ?score;
              aiScoreTimestamp = ?now;
              aiScoreFactors = ?factors;
            };
            resultOpt := ?{
              username = un;
              adminRating = u.adminRating;
              adminRatingComment = u.adminRatingComment;
              adminRatingTimestamp = u.adminRatingTimestamp;
              aiScore = ?score;
              aiScoreTimestamp = ?now;
              aiScoreFactors = ?factors;
            };
            updatedUser;
          } else u;
        };
        case null u;
      };
    });
    if (not found) return #err("User not found");
    switch (resultOpt) {
      case (?r) #ok(r, updated);
      case null #err("User not found");
    };
  };

  public func getRiderRating(
    users : [Types.UserProfile],
    username : Text,
  ) : ?Types.RiderRating {
    let lowerUsername = username.toLower();
    let found = users.find(func(u) {
      switch (u.username) {
        case (?un) un.toLower() == lowerUsername;
        case null false;
      };
    });
    switch (found) {
      case null null;
      case (?u) {
        let un = switch (u.username) { case (?x) x; case null username };
        ?{
          username = un;
          adminRating = u.adminRating;
          adminRatingComment = u.adminRatingComment;
          adminRatingTimestamp = u.adminRatingTimestamp;
          aiScore = u.aiScore;
          aiScoreTimestamp = u.aiScoreTimestamp;
          aiScoreFactors = u.aiScoreFactors;
        };
      };
    };
  };

  public func setTechnicianAdminRating(
    users : [Types.UserProfile],
    username : Text,
    rating : Nat,
  ) : { #ok : [Types.UserProfile]; #err : Text } {
    if (rating < 1 or rating > 5) return #err("Rating must be between 1 and 5");
    var found = false;
    let updated = users.map(func(u : Types.UserProfile) : Types.UserProfile {
      switch (u.username) {
        case (?un) {
          if (un == username) {
            found := true;
            { u with technicianAdminRating = ?rating };
          } else u;
        };
        case null u;
      };
    });
    if (not found) #err("Technician not found")
    else #ok(updated);
  };
};
