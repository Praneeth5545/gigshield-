const mongoose = require("mongoose");

const policySchema = new mongoose.Schema(
  {
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: "Worker", required: true },
    weekStartDate: { type: Date, required: true },
    weekEndDate: { type: Date, required: true },
    weeklyPremium: { type: Number, required: true },
    coverageAmount: { type: Number, required: true }, // max payout this week
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
    zoneRiskMultiplier: { type: Number, default: 1.0 },
    baseWeeklyEarning: { type: Number },
    totalClaimedAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Policy", policySchema);
