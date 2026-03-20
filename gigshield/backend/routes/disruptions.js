const express = require("express");
const router = express.Router();
const Disruption = require("../models/Disruption");
const { processDisruptionClaims } = require("../services/claimEngine");
const { protect } = require("../middleware/auth");

// Mock disruption templates
const DISRUPTION_TEMPLATES = {
  heavy_rain: {
    severity: "high",
    sourceAPIs: ["openweather_mock", "civic_feed_mock"],
    verificationCount: 3,
    metadata: { rainfallMM: 75 },
  },
  flood: {
    severity: "critical",
    sourceAPIs: ["openweather_mock", "civic_feed_mock", "news_feed_mock"],
    verificationCount: 3,
    metadata: { rainfallMM: 150 },
  },
  curfew: {
    severity: "critical",
    sourceAPIs: ["civic_feed_mock", "authority_alert_mock"],
    verificationCount: 2,
    metadata: {},
  },
  strike: {
    severity: "medium",
    sourceAPIs: ["news_feed_mock", "civic_feed_mock"],
    verificationCount: 2,
    metadata: {},
  },
  severe_pollution: {
    severity: "high",
    sourceAPIs: ["aqi_api_mock", "civic_feed_mock"],
    verificationCount: 2,
    metadata: { aqiLevel: 320 },
  },
  app_downtime: {
    severity: "medium",
    sourceAPIs: ["platform_api_mock"],
    verificationCount: 1,
    metadata: { affectedPlatform: "Swiggy", downtimeMinutes: 90 },
  },
  extreme_heat: {
    severity: "medium",
    sourceAPIs: ["openweather_mock", "civic_feed_mock"],
    verificationCount: 2,
    metadata: {},
  },
};

const ALL_ZONES = ["RS Puram", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Ukkadam", "Singanallur"];

// ── POST /api/disruptions/simulate ──────────────────────────────
// Admin: trigger a simulated disruption event
router.post("/simulate", async (req, res) => {
  try {
    const { city = "Coimbatore", eventType, durationHours = 2, affectedZones } = req.body;

    if (!eventType || !DISRUPTION_TEMPLATES[eventType]) {
      return res.status(400).json({ error: "Invalid eventType", valid: Object.keys(DISRUPTION_TEMPLATES) });
    }

    const template = DISRUPTION_TEMPLATES[eventType];
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + durationHours * 3600000);

    const disruption = await Disruption.create({
      city,
      affectedZones: affectedZones || ALL_ZONES,
      eventType,
      severity: template.severity,
      startTime,
      endTime,
      durationHours: Number(durationHours),
      isActive: true,
      sourceAPIs: template.sourceAPIs,
      verificationCount: template.verificationCount,
      metadata: template.metadata,
    });

    // Immediately process claims for active sessions
    const claimResults = await processDisruptionClaims(disruption);

    // Mark disruption ended after processing
    await Disruption.findByIdAndUpdate(disruption._id, {
      isActive: false,
    });

    res.status(201).json({
      message: `Disruption simulated: ${eventType} in ${city}`,
      disruption: {
        id: disruption._id,
        eventType: disruption.eventType,
        city: disruption.city,
        durationHours,
        severity: disruption.severity,
        affectedZones: disruption.affectedZones,
      },
      claimsTriggered: claimResults.length,
      claimResults,
    });
  } catch (err) {
    console.error("Simulate error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/disruptions/active ──────────────────────────────────
router.get("/active", async (req, res) => {
  try {
    const disruptions = await Disruption.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(disruptions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/disruptions/history ────────────────────────────────
router.get("/history", async (req, res) => {
  try {
    const disruptions = await Disruption.find().sort({ createdAt: -1 }).limit(20);
    res.json(disruptions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/disruptions/mock-feed ──────────────────────────────
// Simulates what weather/civic APIs would return
router.get("/mock-feed", (req, res) => {
  const mockFeed = [
    { source: "OpenWeather Mock", city: "Coimbatore", event: "heavy_rain", rainfall_mm: 75, timestamp: new Date() },
    { source: "Civic Feed Mock", city: "Coimbatore", event: "road_closure", zones: ["Ukkadam"], timestamp: new Date() },
    { source: "AQI API Mock", city: "Coimbatore", aqi: 185, status: "Unhealthy", timestamp: new Date() },
    { source: "Platform API Mock", platform: "Swiggy", status: "degraded", uptime: "94%", timestamp: new Date() },
  ];
  res.json(mockFeed);
});

module.exports = router;
