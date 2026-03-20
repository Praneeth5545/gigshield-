require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cron = require("node-cron");

const authRoutes = require("./routes/auth");
const premiumRoutes = require("./routes/premium");
const disruptionRoutes = require("./routes/disruptions");
const claimsRoutes = require("./routes/claims");
const dashboardRoutes = require("./routes/dashboard");
const { checkActiveDisruptions } = require("./services/claimEngine");

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/premium", premiumRoutes);
app.use("/api/disruptions", disruptionRoutes);
app.use("/api/claims", claimsRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ── Health Check ─────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "GigShield API running 🛡️", version: "1.0.0" });
});

// ── MongoDB Connection ────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/gigshield")
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => {
      console.log(`🚀 GigShield server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

// ── Cron: Auto-check disruptions every 5 minutes ─────────────────
// In production this would poll real weather/civic APIs
cron.schedule("*/5 * * * *", async () => {
  try {
    await checkActiveDisruptions();
  } catch (err) {
    console.error("Cron disruption check error:", err.message);
  }
});

module.exports = app;
