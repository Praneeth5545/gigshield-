import React from "react";

const PolicyCard = ({ policy, worker }) => {
  if (!policy) return (
    <div className="card">
      <div className="card-title">Active Policy</div>
      <div className="empty"><div className="empty-icon">📋</div>No active policy found</div>
    </div>
  );

  const weekEnd = new Date(policy.weekEndDate);
  const daysLeft = Math.max(0, Math.ceil((weekEnd - new Date()) / 86400000));
  const usagePercent = policy.coverageAmount > 0
    ? Math.min(100, Math.round((policy.totalClaimedAmount / policy.coverageAmount) * 100))
    : 0;

  return (
    <div className="card">
      <div className="card-title">Active Policy</div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <div className="stat-val">₹{policy.weeklyPremium}</div>
          <div className="stat-label">Weekly Premium</div>
        </div>
        <span className="badge badge-green">● Active</span>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Coverage</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, color: "var(--accent)" }}>₹{policy.coverageAmount}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Days Left</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 18 }}>{daysLeft}d</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Claimed</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, color: "var(--green)" }}>₹{policy.totalClaimedAmount}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Zone Risk</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 18 }}>{policy.zoneRiskMultiplier}x</div>
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11, color: "var(--text3)" }}>
          <span>Coverage Used</span>
          <span>{usagePercent}%</span>
        </div>
        <div className="risk-bar">
          <div className="risk-fill" style={{
            width: `${usagePercent}%`,
            background: usagePercent > 80 ? "var(--red)" : usagePercent > 50 ? "var(--yellow)" : "var(--green)"
          }} />
        </div>
      </div>

      <div style={{ marginTop: 12, fontSize: 11, color: "var(--text3)" }}>
        Coverage: Income loss only · No health/accident/vehicle claims
      </div>
    </div>
  );
};

export default PolicyCard;
