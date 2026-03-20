const mongoose = require("mongoose");

const fraudAlertSchema = new mongoose.Schema(
  {
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: "Worker" },
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: "Claim" },
    alertType: {
      type: String,
      enum: ["duplicate_claim", "gps_spoofing", "suspicious_pattern", "impossible_movement", "repeated_claims"],
    },
    description: { type: String },
    severity: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FraudAlert", fraudAlertSchema);
