import React from "react";

const RISK_COLORS = { low: "var(--green)", medium: "var(--yellow)", high: "var(--accent)", critical: "var(--red)" };

const PremiumWidget = ({ premiumData, riskData }) => {
  if (!premiumData) return null;
  const { premium, coverageAmount, breakdown } = premiumData;
  const riskColor = RISK_COLORS[riskData?.label] || "var(--yellow)";
  const riskPct = riskData ? Math.round(riskData.score * 100) : 0;

  return (
    <div className="card">
      <div className="card-title">Premium & Risk Profile</div>

      <div style={{ display: "flex", gap: 24, marginBottom: 20 }}>
        <div>
          <div className="stat-val" style={{ color: "var(--accent)" }}>₹{premium}</div>
          <div className="stat-label">This Week's Premium</div>
        </div>
        <div>
          <div className="stat-val">₹{coverageAmount}</div>
          <div className="stat-label">Max Coverage</div>
        </div>
      </div>

      {/* Risk meter */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>Risk Score</span>
          <span style={{ fontSize: 12, color: riskColor, fontWeight: 600, textTransform: "uppercase" }}>
            {riskData?.label || "medium"} ({riskPct}%)
          </span>
        </div>
        <div className="risk-bar">
          <div className="risk-fill" style={{ width: `${riskPct}%`, background: riskColor }} />
        </div>
      </div>

      {/* Breakdown */}
      {breakdown && (
        <div style={{ fontSize: 12, color: "var(--text3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <span>Base (1.8% × ₹{breakdown.weeklyEarning})</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>₹{breakdown.base}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <span>Zone Risk Multiplier</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>{breakdown.zoneMultiplier}x</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Seasonal Factor</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>{breakdown.seasonalFactor}x</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumWidget;
