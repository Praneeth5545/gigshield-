import React from "react";

const EVENT_ICONS = {
  heavy_rain: "🌧️",
  flood: "🌊",
  curfew: "🚫",
  strike: "✊",
  severe_pollution: "🌫️",
  app_downtime: "📵",
  extreme_heat: "🌡️",
};

const STATUS_BADGE = {
  paid:     { label: "Paid",     cls: "badge-green" },
  approved: { label: "Approved", cls: "badge-blue" },
  pending:  { label: "Pending",  cls: "badge-yellow" },
  rejected: { label: "Rejected", cls: "badge-red" },
};

const ClaimCard = ({ claim }) => {
  const disruption = claim.disruptionId;
  const icon = EVENT_ICONS[disruption?.eventType] || "⚡";
  const badge = STATUS_BADGE[claim.status] || STATUS_BADGE.pending;

  return (
    <div className="card card-sm" style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ fontSize: 24 }}>{icon}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, textTransform: "capitalize" }}>
              {disruption?.eventType?.replace("_", " ") || "Disruption"}
            </div>
            <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>
              {disruption?.city} · {claim.disruptionOverlapHours}h overlap
            </div>
            <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>
              ₹{claim.hourlyEarning}/hr × {claim.disruptionOverlapHours}h
              {claim.claimType === "passive" && <span style={{ color: "var(--purple)", marginLeft: 6 }}>(Behavioral)</span>}
            </div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, color: claim.status === "paid" ? "var(--green)" : "var(--text)" }}>
            ₹{claim.claimAmount}
          </div>
          <span className={`badge ${badge.cls}`} style={{ marginTop: 4 }}>{badge.label}</span>
        </div>
      </div>

      {claim.payoutReference && (
        <div style={{ marginTop: 10, padding: "6px 10px", background: "rgba(34,197,94,.08)", borderRadius: 6, fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--green)" }}>
          UPI Ref: {claim.payoutReference} · {new Date(claim.payoutTimestamp).toLocaleTimeString()}
        </div>
      )}

      {claim.fraudFlags?.length > 0 && (
        <div style={{ marginTop: 8, fontSize: 11, color: "var(--red)" }}>
          ⚠ Flags: {claim.fraudFlags.join(", ")}
        </div>
      )}
    </div>
  );
};

export default ClaimCard;
