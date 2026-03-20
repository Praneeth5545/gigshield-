const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const Worker = require("../models/Worker");
const Session = require("../models/Session");
const Policy = require("../models/Policy");
const { protect } = require("../middleware/auth");
const { calculatePremium } = require("../services/riskEngine");

// Generate JWT
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || "gigshield_secret", { expiresIn: "7d" });

// ── POST /api/auth/register ──────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, mobile, password, city, deliveryZone, platform, avgWeeklyEarning } = req.body;

    // Validate required fields
    if (!name || !mobile || !password || !deliveryZone || !avgWeeklyEarning) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check duplicate
    const existing = await Worker.findOne({ mobile });
    if (existing) return res.status(409).json({ error: "Mobile number already registered" });

    // Create worker
    const worker = await Worker.create({
      name, mobile, password, city: city || "Coimbatore",
      deliveryZone, platform, avgWeeklyEarning: Number(avgWeeklyEarning),
    });

    // Auto-create first weekly policy
    const premiumData = calculatePremium(worker);
    const now = new Date();
    const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const policy = await Policy.create({
      workerId: worker._id,
      weekStartDate: now,
      weekEndDate: weekEnd,
      weeklyPremium: premiumData.premium,
      coverageAmount: premiumData.coverageAmount,
      zoneRiskMultiplier: premiumData.multiplier,
      baseWeeklyEarning: worker.avgWeeklyEarning,
    });

    res.status(201).json({
      message: "Worker registered successfully",
      token: generateToken(worker._id),
      worker: { id: worker._id, name: worker.name, mobile: worker.mobile, platform: worker.platform, deliveryZone: worker.deliveryZone, avgWeeklyEarning: worker.avgWeeklyEarning, zoneRisk: worker.zoneRisk },
      policy: { premium: policy.weeklyPremium, coverage: policy.coverageAmount },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/auth/login ─────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { mobile, password } = req.body;
    const worker = await Worker.findOne({ mobile });

    if (!worker || !(await worker.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid mobile or password" });
    }

    // Close any existing active sessions
    await Session.updateMany({ workerId: worker._id, isActive: true }, { isActive: false, logoutTime: new Date() });

    // Start new session
    const session = await Session.create({
      workerId: worker._id,
      loginTime: new Date(),
      isActive: true,
      deliveryZone: worker.deliveryZone,
      gpsLocation: { lat: 11.0168, lng: 76.9558 },
    });

    res.json({
      message: "Login successful",
      token: generateToken(worker._id),
      worker: { id: worker._id, name: worker.name, mobile: worker.mobile, platform: worker.platform, deliveryZone: worker.deliveryZone, avgWeeklyEarning: worker.avgWeeklyEarning, avgHourlyEarning: worker.avgHourlyEarning, zoneRisk: worker.zoneRisk },
      sessionId: session._id,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/auth/logout ────────────────────────────────────────
router.post("/logout", protect, async (req, res) => {
  try {
    await Session.updateMany(
      { workerId: req.worker._id, isActive: true },
      { isActive: false, logoutTime: new Date() }
    );
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/auth/me ─────────────────────────────────────────────
router.get("/me", protect, async (req, res) => {
  const activeSession = await Session.findOne({ workerId: req.worker._id, isActive: true });
  res.json({ worker: req.worker, sessionActive: !!activeSession });
});

module.exports = router;
