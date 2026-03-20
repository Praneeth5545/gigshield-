const Worker = require("../models/Worker");
const Session = require("../models/Session");
const Policy = require("../models/Policy");
const Claim = require("../models/Claim");
const Disruption = require("../models/Disruption");
const { runFraudCheck } = require("./fraudDetection");
const { simulatePayout } = require("./payoutSimulator");

const processDisruptionClaims = async (disruption) => {
  // Get ALL recent sessions (last 24 hours) regardless of isActive flag
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const activeSessions = await Session.find({
    createdAt: { $gte: since },
    logoutTime: null
  }).populate("workerId");

  console.log(`Found ${activeSessions.length} active sessions for disruption`);

  const results = [];

  for (const session of activeSessions) {
    const worker = session.workerId;
    if (!worker) continue;

    // Check zone match
    if (disruption.affectedZones.length > 0 &&
        !disruption.affectedZones.includes(worker.deliveryZone)) {
      continue;
    }

    // Find active policy
    const policy = await Policy.findOne({
      workerId: worker._id,
      status: "active",
      weekStartDate: { $lte: new Date() },
      weekEndDate: { $gte: new Date() },
    });

    if (!policy) continue;

    // Calculate overlap
    const sessionStart = new Date(session.loginTime);
    const sessionEnd = new Date(); // still active
    const disruptStart = new Date(disruption.startTime);
    const disruptEnd = disruption.endTime
      ? new Date(disruption.endTime)
      : new Date(disruptStart.getTime() + disruption.durationHours * 3600000);

    const overlapStart = Math.max(sessionStart.getTime(), disruptStart.getTime());
    const overlapEnd = Math.min(sessionEnd.getTime(), disruptEnd.getTime());
    const overlapMs = Math.max(0, overlapEnd - overlapStart);
    let overlapHours = parseFloat((overlapMs / 3600000).toFixed(2));

    // If overlap is 0 (disruption just triggered), use full disruption duration
    if (overlapHours <= 0) {
      overlapHours = disruption.durationHours;
    }

    const hourlyEarning = worker.avgHourlyEarning || 
      parseFloat((worker.avgWeeklyEarning / 56).toFixed(2));
    const claimAmount = parseFloat((hourlyEarning * overlapHours).toFixed(2));

    if (claimAmount <= 0) continue;

    // Fraud check
    const fraudResult = await runFraudCheck(
      worker._id, disruption._id, disruption, session
    );

    // Create claim
    const claim = await Claim.create({
      workerId: worker._id,
      policyId: policy._id,
      disruptionId: disruption._id,
      sessionId: session._id,
      claimType: "active",
      disruptionOverlapHours: overlapHours,
      hourlyEarning,
      claimAmount,
      status: fraudResult.passed ? "approved" : "rejected",
      fraudCheckPassed: fraudResult.passed,
      fraudFlags: fraudResult.flags,
      rejectionReason: fraudResult.passed ? null : fraudResult.flags.join(", "),
    });

    if (fraudResult.passed) {
      const payout = await simulatePayout(worker, claimAmount);
      if (payout.success) {
        await Claim.findByIdAndUpdate(claim._id, {
          status: "paid",
          payoutReference: payout.reference,
          payoutTimestamp: new Date(),
          payoutChannel: "UPI",
        });
        await Policy.findByIdAndUpdate(policy._id, {
          $inc: { totalClaimedAmount: claimAmount },
        });
      }

      results.push({
        workerId: worker._id,
        workerName: worker.name,
        claimAmount,
        overlapHours,
        payout: payout.success ? `₹${claimAmount} credited` : "Payout failed",
        reference: payout.reference,
      });
    }
  }

  return results;
};

const checkActiveDisruptions = async () => {
  const activeDisruptions = await Disruption.find({ isActive: true });
  for (const disruption of activeDisruptions) {
    await processDisruptionClaims(disruption);
  }
};

module.exports = { processDisruptionClaims, checkActiveDisruptions };