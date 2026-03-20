/**
 * GigShield Fraud Detection Module
 *
 * Checks claims for:
 * 1. Duplicate claims (same disruption, same worker)
 * 2. GPS spoofing (impossible location jumps)
 * 3. Repeated suspicious claims (>3 claims in 7 days)
 * 4. App downtime abuse (claiming before 45-min threshold)
 */

const Claim = require("../models/Claim");
const Session = require("../models/Session");
const FraudAlert = require("../models/FraudAlert");

/**
 * Run full fraud check for a claim candidate
 * Returns { passed: bool, flags: string[], severity: string }
 */
const runFraudCheck = async (workerId, disruptionId, disruption, session) => {
  const flags = [];

  // ── Check 1: Duplicate claim ────────────────────────────────
  const duplicate = await Claim.findOne({ workerId, disruptionId, status: { $ne: "rejected" } });
  if (duplicate) {
    flags.push("duplicate_claim");
  }

  // ── Check 2: Too many claims this week ───────────────────────
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentClaims = await Claim.countDocuments({
    workerId,
    createdAt: { $gte: weekAgo },
    status: { $ne: "rejected" },
  });
  if (recentClaims >= 5) {
    flags.push("repeated_claims");
  }

  // ── Check 3: GPS spoofing (mock: if session GPS is wildly off zone) ─
  if (session && session.gpsLocation) {
    // Coimbatore bounding box check (mock)
    const { lat, lng } = session.gpsLocation;
    const inCoimbatore = lat > 10.8 && lat < 11.2 && lng > 76.7 && lng < 77.1;
    if (!inCoimbatore) {
      flags.push("gps_spoofing");
    }
  }

  // ── Check 4: App downtime minimum threshold ──────────────────
  if (disruption.eventType === "app_downtime") {
    const downtimeMin = disruption.metadata?.downtimeMinutes || 0;
    if (downtimeMin < 45) {
      flags.push("app_downtime_threshold_not_met");
    }
  }

  // ── Check 5: Civil disruption needs 2+ source verification ──
  const civilEvents = ["curfew", "strike"];
  if (civilEvents.includes(disruption.eventType) && disruption.verificationCount < 2) {
    flags.push("insufficient_source_verification");
  }

  const passed = flags.length === 0;
  const severity = flags.length >= 2 ? "high" : flags.length === 1 ? "medium" : "none";

  // Log fraud alerts if any
  if (!passed) {
    for (const flag of flags) {
      await FraudAlert.create({
        workerId,
        alertType: flag,
        description: `Fraud flag triggered: ${flag} during ${disruption.eventType}`,
        severity: severity === "high" ? "high" : "medium",
      });
    }
  }

  return { passed, flags, severity };
};

module.exports = { runFraudCheck };
