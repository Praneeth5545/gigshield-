const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { calculatePremium, computeRiskScore } = require("../services/riskEngine");
const Policy = require("../models/Policy");

// ── GET /api/premium/:workerId ───────────────────────────────────
router.get("/:workerId", protect, async (req, res) => {
  try {
    const worker = req.worker;
    const premiumData = calculatePremium(worker);
    const riskData = computeRiskScore(worker);

    // Get current active policy
    const policy = await Policy.findOne({
      workerId: worker._id,
      status: "active",
      weekStartDate: { $lte: new Date() },
      weekEndDate: { $gte: new Date() },
    });

    res.json({
      premium: premiumData,
      risk: riskData,
      activePolicy: policy,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/premium/risk/:workerId ──────────────────────────────
router.get("/risk/:workerId", protect, async (req, res) => {
  try {
    const riskData = computeRiskScore(req.worker);
    res.json(riskData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
