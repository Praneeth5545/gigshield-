const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const workerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    city: { type: String, required: true, default: "Coimbatore" },
    deliveryZone: {
      type: String,
      required: true,
      enum: ["RS Puram", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Ukkadam", "Singanallur"],
    },
    zoneRisk: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    platform: {
      type: String,
      enum: ["Swiggy", "Zomato", "Zepto", "Blinkit", "Amazon"],
      default: "Swiggy",
    },
    avgWeeklyEarning: { type: Number, required: true, default: 5000 },
    avgHourlyEarning: { type: Number, default: 0 }, // computed
    riskScore: { type: Number, default: 0.5 },
    riskLabel: { type: String, default: "medium" },
    // Behavioral baseline: usual working hours (24hr format)
    usualLoginHour: { type: Number, default: 10 },
    usualLogoutHour: { type: Number, default: 22 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before save
workerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  // Compute hourly earning from weekly (assuming 7 days × 8 hrs = 56 hrs/week)
  this.avgHourlyEarning = parseFloat((this.avgWeeklyEarning / 56).toFixed(2));
  next();
});

// Zone → risk mapping
workerSchema.pre("save", function (next) {
  const highRiskZones = ["Ukkadam", "Singanallur"];
  const lowRiskZones = ["RS Puram", "Saibaba Colony"];
  if (highRiskZones.includes(this.deliveryZone)) this.zoneRisk = "high";
  else if (lowRiskZones.includes(this.deliveryZone)) this.zoneRisk = "low";
  else this.zoneRisk = "medium";
  next();
});

workerSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("Worker", workerSchema);
