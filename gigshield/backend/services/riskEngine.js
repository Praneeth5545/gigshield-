/**
 * GigShield AI Risk Engine
 * Computes risk scores and weekly premiums for gig workers.
 *
 * Inputs: worker profile (zone, historical disruptions, weekly earning)
 * Output: premium (₹), risk score (0–1), risk label, coverage amount
 */

// ── Zone Risk Multipliers ─────────────────────────────────────────
const ZONE_MULTIPLIERS = {
  low: 0.9,
  medium: 1.0,
  high: 1.2,
};

// ── Disruption history per zone (mock historical data) ───────────
const ZONE_DISRUPTION_HISTORY = {
  "RS Puram":        { avgPerWeek: 0.3, severity: "low" },
  "Saibaba Colony":  { avgPerWeek: 0.4, severity: "low" },
  "Gandhipuram":     { avgPerWeek: 0.8, severity: "medium" },
  "Peelamedu":       { avgPerWeek: 0.9, severity: "medium" },
  "Ukkadam":         { avgPerWeek: 1.5, severity: "high" },
  "Singanallur":     { avgPerWeek: 1.8, severity: "high" },
};

const SEASONAL_FACTOR = () => {
  // Monsoon months (Jun–Oct) = higher risk
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 10) return 1.15;
  return 1.0;
};

/**
 * Calculate weekly premium for a worker
 * Formula: Premium = 1.8% × avgWeeklyEarning × zoneMultiplier
 * Cap change at ±15% from previous week
 */
const calculatePremium = (worker, previousPremium = null) => {
  const zoneMultiplier = ZONE_MULTIPLIERS[worker.zoneRisk] || 1.0;
  const base = worker.avgWeeklyEarning * 0.018;
  let premium = parseFloat((base * zoneMultiplier).toFixed(2));

  // Apply seasonal adjustment (minor)
  premium = parseFloat((premium * SEASONAL_FACTOR()).toFixed(2));

  // Cap at ±15% from previous week
  if (previousPremium) {
    const maxIncrease = previousPremium * 1.15;
    const maxDecrease = previousPremium * 0.85;
    premium = Math.min(Math.max(premium, maxDecrease), maxIncrease);
    premium = parseFloat(premium.toFixed(2));
  }

  // Coverage = 80% of weekly earning (capped)
  const coverageAmount = parseFloat((worker.avgWeeklyEarning * 0.8).toFixed(2));

  return {
    premium,
    coverageAmount,
    multiplier: zoneMultiplier,
    breakdown: {
      base: parseFloat(base.toFixed(2)),
      zoneMultiplier,
      seasonalFactor: SEASONAL_FACTOR(),
      weeklyEarning: worker.avgWeeklyEarning,
    },
  };
};

/**
 * AI Risk Scoring
 * Returns a score 0–1 and label (low/medium/high/critical)
 */
const computeRiskScore = (worker) => {
  const zoneHistory = ZONE_DISRUPTION_HISTORY[worker.deliveryZone] || { avgPerWeek: 0.8, severity: "medium" };

  let score = 0;

  // Factor 1: Zone disruption frequency (0–0.4)
  score += Math.min(zoneHistory.avgPerWeek / 5, 0.4);

  // Factor 2: Zone risk base (0–0.3)
  const zoneScores = { low: 0.1, medium: 0.2, high: 0.3 };
  score += zoneScores[worker.zoneRisk] || 0.2;

  // Factor 3: Seasonal factor (0–0.2)
  score += (SEASONAL_FACTOR() - 1) * 2;

  // Factor 4: Platform exposure (Swiggy/Zomato = outdoor = higher)
  const platformRisk = ["Swiggy", "Zomato"].includes(worker.platform) ? 0.1 : 0.05;
  score += platformRisk;

  score = Math.min(parseFloat(score.toFixed(3)), 1.0);

  let label = "low";
  if (score > 0.7) label = "critical";
  else if (score > 0.5) label = "high";
  else if (score > 0.3) label = "medium";

  return { score, label, zoneHistory };
};

module.exports = { calculatePremium, computeRiskScore, ZONE_MULTIPLIERS };
