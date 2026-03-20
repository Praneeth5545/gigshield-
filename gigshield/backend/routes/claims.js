const express = require("express");
const router = express.Router();
const Claim = require("../models/Claim");
const { protect } = require("../middleware/auth");

// ── GET /api/claims/:workerId ────────────────────────────────────
router.get("/:workerId", protect, async (req, res) => {
  try {
    const claims = await Claim.find({ workerId: req.worker._id })
      .populate("disruptionId", "eventType city startTime durationHours severity")
      .sort({ createdAt: -1 })
      .limit(20);

    const totalEarned = claims
      .filter((c) => c.status === "paid")
      .reduce((sum, c) => sum + c.claimAmount, 0);

    res.json({ claims, totalEarned: parseFloat(totalEarned.toFixed(2)), count: claims.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/claims/all (admin) ──────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate("workerId", "name mobile platform deliveryZone")
      .populate("disruptionId", "eventType city startTime")
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(claims);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
