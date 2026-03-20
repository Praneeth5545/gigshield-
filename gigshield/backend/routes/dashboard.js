const express = require("express");
const router = express.Router();
const Worker = require("../models/Worker");
const Claim = require("../models/Claim");
const Disruption = require("../models/Disruption");
const Policy = require("../models/Policy");
const FraudAlert = require("../models/FraudAlert");
const Session = require("../models/Session");

// ── GET /api/dashboard/admin ─────────────────────────────────────
router.get("/admin", async (req, res) => {
  try {
    const [
      totalWorkers,
      activeSessions,
      activeDisruptions,
      allClaims,
      fraudAlerts,
      activePolicies,
    ] = await Promise.all([
      Worker.countDocuments(),
      Session.countDocuments({ isActive: true }),
      Disruption.countDocuments({ isActive: true }),
      Claim.find().sort({ createdAt: -1 }).limit(100),
      FraudAlert.find({ resolved: false }).sort({ createdAt: -1 }).limit(20),
      Policy.countDocuments({ status: "active" }),
    ]);

    const totalClaims = allClaims.length;
    const paidClaims = allClaims.filter((c) => c.status === "paid");
    const rejectedClaims = allClaims.filter((c) => c.status === "rejected");
    const totalPaidOut = paidClaims.reduce((sum, c) => sum + c.claimAmount, 0);

    // Loss ratio: total paid / total premium collected (mock)
    const totalPremiumCollected = activePolicies * 90; // avg ₹90/week
    const lossRatio = totalPremiumCollected > 0
      ? parseFloat(((totalPaidOut / totalPremiumCollected) * 100).toFixed(1))
      : 0;

    // Claims by disruption type
    const claimsByType = {};
    for (const claim of allClaims) {
      if (claim.disruptionId) {
        const disruption = await Disruption.findById(claim.disruptionId).select("eventType");
        if (disruption) {
          claimsByType[disruption.eventType] = (claimsByType[disruption.eventType] || 0) + 1;
        }
      }
    }

    // Recent disruptions
    const recentDisruptions = await Disruption.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      summary: {
        totalWorkers,
        activeSessions,
        activeDisruptions,
        totalClaims,
        paidClaims: paidClaims.length,
        rejectedClaims: rejectedClaims.length,
        totalPaidOut: parseFloat(totalPaidOut.toFixed(2)),
        activePolicies,
        lossRatio,
        fraudAlertCount: fraudAlerts.length,
      },
      claimsByType,
      recentClaims: allClaims.slice(0, 10),
      fraudAlerts: fraudAlerts.slice(0, 5),
      recentDisruptions: recentDisruptions.slice(0, 5),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/dashboard/worker/:workerId ──────────────────────────
router.get("/worker/:workerId", async (req, res) => {
  try {
    const { workerId } = req.params;

    const [worker, activeSession, policy, claims] = await Promise.all([
      Worker.findById(workerId).select("-password"),
      Session.findOne({ workerId, isActive: true }),
      Policy.findOne({ workerId, weekStartDate: { $lte: new Date() }, weekEndDate: { $gte: new Date() } }),
      Claim.find({ workerId }).populate("disruptionId", "eventType city startTime durationHours").sort({ createdAt: -1 }).limit(10),
    ]);

    const earningsProtected = claims
      .filter((c) => c.status === "paid")
      .reduce((sum, c) => sum + c.claimAmount, 0);

    res.json({
      worker,
      activeSession: !!activeSession,
      sessionSince: activeSession?.loginTime,
      policy,
      claims,
      earningsProtected: parseFloat(earningsProtected.toFixed(2)),
      claimCount: claims.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
