const mongoose = require("mongoose");

const disruptionSchema = new mongoose.Schema(
  {
    city: { type: String, required: true, default: "Coimbatore" },
    affectedZones: [{ type: String }],
    eventType: {
      type: String,
      required: true,
      enum: ["heavy_rain", "flood", "curfew", "strike", "severe_pollution", "app_downtime", "extreme_heat"],
    },
    severity: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    startTime: { type: Date, required: true, default: Date.now },
    endTime: { type: Date, default: null },
    durationHours: { type: Number, default: 0 }, // computed when ended
    isActive: { type: Boolean, default: true },
    sourceAPIs: [{ type: String }], // which mock APIs confirmed this
    verificationCount: { type: Number, default: 1 }, // must be ≥2 for civil disruptions
    metadata: {
      rainfallMM: Number,
      aqiLevel: Number,
      affectedPlatform: String, // for app_downtime
      downtimeMinutes: Number,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Disruption", disruptionSchema);
