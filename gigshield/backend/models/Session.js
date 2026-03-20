const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: "Worker", required: true },
    loginTime: { type: Date, required: true, default: Date.now },
    logoutTime: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    gpsLocation: {
      lat: { type: Number, default: 11.0168 }, // Coimbatore default
      lng: { type: Number, default: 76.9558 },
    },
    deliveryZone: { type: String },
  },
  { timestamps: true }
);

// Virtual: duration in hours
sessionSchema.virtual("durationHours").get(function () {
  const end = this.logoutTime || new Date();
  return parseFloat(((end - this.loginTime) / 3600000).toFixed(2));
});

module.exports = mongoose.model("Session", sessionSchema);
