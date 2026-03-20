const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema(
  {
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: "Worker", required: true },
    policyId: { type: mongoose.Schema.Types.ObjectId, ref: "Policy" },
    disruptionId: { type: mongoose.Schema.Types.ObjectId, ref: "Disruption", required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "Session" },

    claimType: { type: String, enum: ["active", "passive"], default: "active" },
    // active  = worker was logged in during disruption
    // passive = behavioral baseline suggests worker would have worked

    disruptionOverlapHours: { type: Number, required: true },
    hourlyEarning: { type: Number, required: true },
    claimAmount: { type: Number, required: true },
    // Formula: claimAmount = hourlyEarning × disruptionOverlapHours

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "paid"],
      default: "pending",
    },
    fraudCheckPassed: { type: Boolean, default: false },
    fraudFlags: [{ type: String }],

    payoutReference: { type: String, default: null },
    payoutTimestamp: { type: Date, default: null },
    payoutChannel: { type: String, default: "UPI" },

    rejectionReason: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Claim", claimSchema);
