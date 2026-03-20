import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAdminDashboard, simulateDisruption,
  getDisruptionHistory, getAllClaims
} from "../services/api";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const DISRUPTION_TYPES = [
  { val: "heavy_rain",      label: "🌧️ Heavy Rain" },
  { val: "flood",           label: "🌊 Flood" },
  { val: "curfew",          label: "🚫 Curfew" },
  { val: "strike",          label: "✊ Strike" },
  { val: "severe_pollution",label: "🌫️ Severe Pollution" },
  { val: "app_downtime",    label: "📵 App Downtime" },
  { val: "extreme_heat",    label: "🌡️ Extreme Heat" },
];

const ALL_ZONES = ["RS Puram", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Ukkadam", "Singanallur"];
const PIE_COLORS = ["#f5a623", "#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#eab308", "#ff6b35"];

const Admin = () => {
  const [summary, setSummary] = useState(null);
  const [claimsByType, setClaimsByType] = useState({});
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [recentDisruptions, setRecentDisruptions] = useState([]);
  const [recentClaims, setRecentClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  // Simulator state
  const [simForm, setSimForm] = useState({ eventType: "heavy_rain", durationHours: 2, affectedZones: [] });
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState(null);

  const loadData = async () => {
    try {
      const { data } = await getAdminDashboard();
      setSummary(data.summary);
      setClaimsByType(data.claimsByType || {});
      setFraudAlerts(data.fraudAlerts || []);
      setRecentDisruptions(data.recentDisruptions || []);
      setRecentClaims(data.recentClaims || []);
    } catch (err) {
      console.error("Admin load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSimulate = async () => {
    setSimLoading(true);
    setSimResult(null);
    try {
      const payload = {
        ...simForm,
        durationHours: Number(simForm.durationHours),
        affectedZones: simForm.affectedZones.length === 0 ? ALL_ZONES : simForm.affectedZones,
      };
      const { data } = await simulateDisruption(payload);
      setSimResult(data);
      await loadData(); // Refresh
    } catch (err) {
      setSimResult({ error: err.response?.data?.error || "Simulation failed" });
    } finally {
      setSimLoading(false);
    }
  };

  const toggleZone = (zone) => {
    setSimForm((f) => ({
      ...f,
      affectedZones: f.affectedZones.includes(zone)
        ? f.affectedZones.filter((z) => z !== zone)
        : [...f.affectedZones, zone],
    }));
  };

  // Prepare chart data
  const claimsChartData = Object.entries(claimsByType).map(([type, count]) => ({
    name: type.replace(/_/g, " "),
    claims: count,
  }));

  if (loading) return (
    <div className="loading-screen"><div className="spinner" /></div>
  );

  return (
    <div className="page" style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* Top bar */}
      <nav className="navbar">
        <div className="navbar-logo">🛡️ GigShield <span>| Admin Console</span></div>
        <div className="navbar-right">
          <Link to="/dashboard" className="btn btn-secondary btn-sm">Worker View</Link>
        </div>
      </nav>

      <div className="container" style={{ padding: "24px" }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontFamily: "var(--font-head)", fontWeight: 700 }}>Admin Dashboard</h1>
          <div style={{ color: "var(--text2)", fontSize: 13 }}>Real-time insurance operations & fraud monitoring</div>
        </div>

        {/* Summary stats */}
        {summary && (
          <div className="grid-4" style={{ marginBottom: 20 }}>
            {[
              { label: "Total Workers", val: summary.totalWorkers, color: "var(--blue)" },
              { label: "Active Sessions", val: summary.activeSessions, color: "var(--green)" },
              { label: "Total Claims", val: summary.totalClaims, color: "var(--accent)" },
              { label: "Total Paid Out", val: `₹${summary.totalPaidOut}`, color: "var(--green)" },
              { label: "Active Policies", val: summary.activePolicies, color: "var(--blue)" },
              { label: "Loss Ratio", val: `${summary.lossRatio}%`, color: summary.lossRatio > 80 ? "var(--red)" : "var(--yellow)" },
              { label: "Fraud Alerts", val: summary.fraudAlertCount, color: summary.fraudAlertCount > 0 ? "var(--red)" : "var(--green)" },
              { label: "Paid Claims", val: summary.paidClaims, color: "var(--green)" },
            ].map(({ label, val, color }) => (
              <div key={label} className="card card-sm">
                <div className="stat-val" style={{ color, fontSize: 24 }}>{val}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="grid-2" style={{ marginBottom: 20 }}>
          {/* Claims by type chart */}
          <div className="card">
            <div className="card-title">Claims by Disruption Type</div>
            {claimsChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={claimsChartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--text3)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--text3)" }} />
                  <Tooltip
                    contentStyle={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="claims" fill="var(--accent)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty"><div className="empty-icon">📊</div>No claim data yet. Simulate a disruption!</div>
            )}
          </div>

          {/* Claim status pie */}
          <div className="card">
            <div className="card-title">Claim Status Distribution</div>
            {summary && (summary.paidClaims + summary.rejectedClaims) > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Paid", value: summary.paidClaims },
                      { name: "Rejected", value: summary.rejectedClaims },
                      { name: "Pending", value: summary.totalClaims - summary.paidClaims - summary.rejectedClaims },
                    ]}
                    cx="50%" cy="50%" outerRadius={70}
                    dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {["var(--green)", "var(--red)", "var(--yellow)"].map((color, i) => (
                      <Cell key={i} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty"><div className="empty-icon">🥧</div>No claims to show yet</div>
            )}
          </div>
        </div>

        {/* ── Disruption Simulator ────────────────────────── */}
        <div className="card" style={{ marginBottom: 20, border: "1px solid rgba(245,166,35,.3)" }}>
          <div className="card-title" style={{ color: "var(--accent)" }}>⚡ Disruption Simulator</div>
          <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 16 }}>
            Trigger a simulated disruption event. Claims will be auto-processed for all active sessions.
          </div>

          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Event Type</label>
              <select className="form-input" value={simForm.eventType}
                onChange={(e) => setSimForm({ ...simForm, eventType: e.target.value })}>
                {DISRUPTION_TYPES.map((t) => (
                  <option key={t.val} value={t.val}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Duration (Hours)</label>
              <input className="form-input" type="number" min={0.5} max={12} step={0.5}
                value={simForm.durationHours}
                onChange={(e) => setSimForm({ ...simForm, durationHours: e.target.value })} />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="form-label">Affected Zones (leave blank = all zones)</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
              {ALL_ZONES.map((z) => (
                <button key={z}
                  className={`btn btn-sm ${simForm.affectedZones.includes(z) ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => toggleZone(z)} type="button">
                  {z}
                </button>
              ))}
            </div>
          </div>

          {/* Preview formula */}
          <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 12, color: "var(--text2)" }}>
            <strong style={{ color: "var(--accent)" }}>Payout Formula:</strong> Hourly Earning × {simForm.durationHours} hours overlap
            <br />Example: ₹89.29/hr × {simForm.durationHours}h = <strong style={{ color: "var(--green)" }}>₹{(89.29 * simForm.durationHours).toFixed(2)}</strong> per worker
          </div>

          <button className="btn btn-primary" onClick={handleSimulate} disabled={simLoading}>
            {simLoading ? "⚙️ Processing Claims..." : "🚨 Trigger Disruption & Auto-Claim"}
          </button>

          {simResult && (
            <div style={{ marginTop: 16 }}>
              {simResult.error ? (
                <div style={{ color: "var(--red)", fontSize: 13 }}>❌ {simResult.error}</div>
              ) : (
                <div style={{ background: "rgba(34,197,94,.08)", border: "1px solid rgba(34,197,94,.25)", borderRadius: 10, padding: 16 }}>
                  <div style={{ fontWeight: 700, color: "var(--green)", marginBottom: 8 }}>
                    ✅ Disruption Processed — {simResult.claimsTriggered} claim(s) triggered
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 10 }}>
                    Event: {simResult.disruption?.eventType} · {simResult.disruption?.durationHours}h ·
                    City: {simResult.disruption?.city} · Severity: {simResult.disruption?.severity}
                  </div>
                  {simResult.claimResults?.map((r, i) => (
                    <div key={i} style={{ padding: "8px 10px", background: "var(--bg3)", borderRadius: 6, marginBottom: 6, fontSize: 12 }}>
                      <span style={{ color: "var(--text)" }}>{r.workerName}</span>
                      <span style={{ color: "var(--text3)", margin: "0 8px" }}>·</span>
                      <span style={{ color: "var(--green)", fontFamily: "var(--font-mono)" }}>₹{r.claimAmount}</span>
                      <span style={{ color: "var(--text3)", margin: "0 8px" }}>·</span>
                      <span style={{ color: "var(--text2)" }}>{r.overlapHours}h overlap</span>
                      <span style={{ color: "var(--text3)", margin: "0 8px" }}>·</span>
                      <span style={{ color: "var(--green)" }}>{r.payout}</span>
                    </div>
                  ))}
                  {simResult.claimsTriggered === 0 && (
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>
                      No active sessions found. Have workers login first to see claims triggered.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid-2">
          {/* Fraud Alerts */}
          <div className="card">
            <div className="card-title" style={{ color: "var(--red)" }}>🚨 Fraud Alerts</div>
            {fraudAlerts.length > 0 ? (
              fraudAlerts.map((alert) => (
                <div key={alert._id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, textTransform: "capitalize" }}>
                      {alert.alertType?.replace(/_/g, " ")}
                    </span>
                    <span className={`badge ${alert.severity === "high" ? "badge-red" : "badge-yellow"}`}>
                      {alert.severity}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 3 }}>{alert.description}</div>
                </div>
              ))
            ) : (
              <div className="empty"><div className="empty-icon">✅</div>No active fraud alerts</div>
            )}
          </div>

          {/* Recent disruptions */}
          <div className="card">
            <div className="card-title">Recent Disruptions</div>
            {recentDisruptions.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th><th>Duration</th><th>Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDisruptions.map((d) => (
                    <tr key={d._id}>
                      <td style={{ textTransform: "capitalize" }}>{d.eventType?.replace(/_/g, " ")}</td>
                      <td className="mono">{d.durationHours}h</td>
                      <td>
                        <span className={`badge ${
                          d.severity === "critical" ? "badge-red" :
                          d.severity === "high" ? "badge-orange" :
                          d.severity === "medium" ? "badge-yellow" : "badge-green"
                        }`}>{d.severity}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty"><div className="empty-icon">🌤️</div>No disruptions yet</div>
            )}
          </div>
        </div>

        {/* Recent Claims */}
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-title">Recent Claims</div>
          {recentClaims.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Worker</th><th>Type</th><th>Overlap</th><th>Amount</th><th>Status</th><th>UPI Ref</th>
                </tr>
              </thead>
              <tbody>
                {recentClaims.map((c) => (
                  <tr key={c._id}>
                    <td>{c.workerId?.name || "—"}</td>
                    <td style={{ textTransform: "capitalize" }}>{c.disruptionId?.eventType?.replace(/_/g, " ") || "—"}</td>
                    <td className="mono">{c.disruptionOverlapHours}h</td>
                    <td className="mono" style={{ color: "var(--green)" }}>₹{c.claimAmount}</td>
                    <td>
                      <span className={`badge ${
                        c.status === "paid" ? "badge-green" :
                        c.status === "rejected" ? "badge-red" :
                        c.status === "approved" ? "badge-blue" : "badge-yellow"
                      }`}>{c.status}</span>
                    </td>
                    <td className="mono" style={{ fontSize: 11, color: "var(--text3)" }}>
                      {c.payoutReference || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty"><div className="empty-icon">🧾</div>No claims yet</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
