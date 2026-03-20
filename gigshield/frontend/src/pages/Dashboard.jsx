import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { getWorkerDashboard, getPremium, getActiveDisruptions } from "../services/api";
import Navbar from "../components/Navbar";
import PolicyCard from "../components/PolicyCard";
import PremiumWidget from "../components/PremiumWidget";
import ClaimCard from "../components/ClaimCard";
import DisruptionAlert from "../components/DisruptionAlert";

const Dashboard = () => {
  const { worker } = useAuth();
  const [dash, setDash] = useState(null);
  const [premiumData, setPremiumData] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [disruptions, setDisruptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!worker) return;
    try {
      const [dashRes, premRes, disruptRes] = await Promise.all([
        getWorkerDashboard(worker.id),
        getPremium(worker.id),
        getActiveDisruptions(),
      ]);
      setDash(dashRes.data);
      setPremiumData(premRes.data.premium);
      setRiskData(premRes.data.risk);
      setDisruptions(disruptRes.data);
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  }, [worker]);

  useEffect(() => {
    loadData();
    // Poll every 15s for real-time claim updates
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, [loadData]);

  if (loading) return (
    <>
      <Navbar />
      <div className="loading-screen"><div className="spinner" /></div>
    </>
  );

  const stats = [
    { label: "Earnings Protected", val: `₹${dash?.earningsProtected ?? 0}`, color: "var(--green)" },
    { label: "Claims This Week", val: dash?.claimCount ?? 0, color: "var(--blue)" },
    { label: "Hourly Rate", val: `₹${worker?.avgHourlyEarning ?? 0}`, color: "var(--accent)" },
    { label: "Session", val: dash?.activeSession ? "Active" : "Inactive", color: dash?.activeSession ? "var(--green)" : "var(--text3)" },
  ];

  return (
    <div className="page">
      <Navbar />

      <div className="container" style={{ padding: "24px" }}>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontFamily: "var(--font-head)", fontWeight: 700 }}>
            Welcome back, {worker?.name?.split(" ")[0]} 👋
          </h1>
          <div style={{ color: "var(--text2)", fontSize: 13, marginTop: 4 }}>
            {worker?.platform} · {worker?.deliveryZone} · {worker?.city}
            {dash?.sessionSince && (
              <span style={{ marginLeft: 8, color: "var(--green)" }}>
                ● Session since {new Date(dash.sessionSince).toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        {/* Active disruption alerts */}
        {disruptions.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            {disruptions.map((d) => (
              <div key={d._id} style={{ marginBottom: 8 }}>
                <DisruptionAlert disruption={d} />
              </div>
            ))}
          </div>
        )}

        {/* Latest paid claim highlight */}
        {dash?.claims?.find(c => c.status === "paid") && (() => {
          const latest = dash.claims.find(c => c.status === "paid");
          return (
            <div className="payout-success" style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: "var(--green)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                ✅ Latest Auto-Payout
              </div>
              <div className="payout-amount">₹{latest.claimAmount}</div>
              <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 4 }}>
                {latest.disruptionId?.eventType?.replace(/_/g, " ")} · {latest.disruptionOverlapHours}h ×
                ₹{latest.hourlyEarning}/hr · UPI credited
              </div>
              {latest.payoutReference && (
                <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text3)", marginTop: 4 }}>
                  Ref: {latest.payoutReference}
                </div>
              )}
            </div>
          );
        })()}

        {/* Stats row */}
        <div className="grid-4" style={{ marginBottom: 20 }}>
          {stats.map(({ label, val, color }) => (
            <div key={label} className="card card-sm">
              <div className="stat-val" style={{ color }}>{val}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid-2" style={{ marginBottom: 20 }}>
          <PolicyCard policy={dash?.policy} worker={worker} />
          <PremiumWidget premiumData={premiumData} riskData={riskData} />
        </div>

        {/* Claims history */}
        <div className="card">
          <div className="card-title">Claim History</div>
          {dash?.claims?.length > 0 ? (
            dash.claims.map((c) => <ClaimCard key={c._id} claim={c} />)
          ) : (
            <div className="empty">
              <div className="empty-icon">🧾</div>
              No claims yet. Your claims are automatic — no action needed from you!
            </div>
          )}
        </div>

        {/* How it works */}
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-title">How GigShield Works</div>
          <div className="grid-4" style={{ gap: 12 }}>
            {[
              ["1", "Login", "Your session starts when you login to GigShield"],
              ["2", "Disruption Detected", "Our system monitors weather, civic & platform feeds"],
              ["3", "Overlap Calculated", "We compute your session × disruption duration"],
              ["4", "Auto Payout", "₹(hourly earning × hours) credited to your UPI instantly"],
            ].map(([num, title, desc]) => (
              <div key={num} style={{ textAlign: "center", padding: "12px 8px" }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--accent)", color: "#000", fontWeight: 800, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px" }}>{num}</div>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
