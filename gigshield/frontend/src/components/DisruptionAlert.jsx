import React from "react";

const EVENT_ICONS = {
  heavy_rain: "🌧️", flood: "🌊", curfew: "🚫",
  strike: "✊", severe_pollution: "🌫️", app_downtime: "📵", extreme_heat: "🌡️",
};

const DisruptionAlert = ({ disruption }) => {
  if (!disruption) return null;
  const icon = EVENT_ICONS[disruption.eventType] || "⚡";

  return (
    <div className="disruption-strip">
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: "var(--accent)", textTransform: "capitalize" }}>
          {disruption.eventType.replace(/_/g, " ")} Alert — {disruption.city}
        </div>
        <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>
          {disruption.affectedZones?.length > 0
            ? `Zones: ${disruption.affectedZones.join(", ")}`
            : "All zones affected"
          } · {disruption.durationHours}h · Severity: {disruption.severity}
        </div>
      </div>
      <div>
        <span className="badge badge-orange">● Live</span>
      </div>
    </div>
  );
};

export default DisruptionAlert;
