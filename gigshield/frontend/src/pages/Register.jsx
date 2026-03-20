import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerWorker } from "../services/api";
import { useAuth } from "../context/AuthContext";

const ZONES = ["RS Puram", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Ukkadam", "Singanallur"];
const PLATFORMS = ["Swiggy", "Zomato", "Zepto", "Blinkit", "Amazon"];

const ZONE_RISK = {
  "RS Puram": "low", "Saibaba Colony": "low",
  "Gandhipuram": "medium", "Peelamedu": "medium",
  "Ukkadam": "high", "Singanallur": "high",
};

const RISK_COLOR = { low: "var(--green)", medium: "var(--yellow)", high: "var(--red)" };

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: "", mobile: "", password: "", city: "Coimbatore",
    deliveryZone: "Gandhipuram", platform: "Swiggy", avgWeeklyEarning: 5000,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

  const updateField = (field, val) => {
    setForm((f) => ({ ...f, [field]: val }));
    // Preview premium when zone or earning changes
    if (field === "deliveryZone" || field === "avgWeeklyEarning") {
      const earning = field === "avgWeeklyEarning" ? val : form.avgWeeklyEarning;
      const zone = field === "deliveryZone" ? val : form.deliveryZone;
      const risk = ZONE_RISK[zone] || "medium";
      const mult = { low: 0.9, medium: 1.0, high: 1.2 }[risk];
      setPreview({
        premium: parseFloat((earning * 0.018 * mult).toFixed(2)),
        risk,
        coverage: parseFloat((earning * 0.8).toFixed(2)),
        hourly: parseFloat((earning / 56).toFixed(2)),
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await registerWorker({ ...form, avgWeeklyEarning: Number(form.avgWeeklyEarning) });
      login(data.token, data.worker);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const risk = ZONE_RISK[form.deliveryZone] || "medium";

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 500 }}>
        <div className="auth-logo">🛡️ GigShield</div>
        <div className="auth-sub">Register as a delivery partner — get covered in 2 minutes</div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="Ravi Kumar" value={form.name}
                onChange={(e) => updateField("name", e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input className="form-input" placeholder="9876543210" value={form.mobile}
                onChange={(e) => updateField("mobile", e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="Create a password" value={form.password}
              onChange={(e) => updateField("password", e.target.value)} required />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Delivery Platform</label>
              <select className="form-input" value={form.platform}
                onChange={(e) => updateField("platform", e.target.value)}>
                {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} readOnly style={{ opacity: 0.6 }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Delivery Zone
              <span style={{ marginLeft: 8, fontSize: 11, color: RISK_COLOR[risk], fontWeight: 600 }}>
                ({risk} risk)
              </span>
            </label>
            <select className="form-input" value={form.deliveryZone}
              onChange={(e) => updateField("deliveryZone", e.target.value)}>
              {ZONES.map((z) => (
                <option key={z} value={z}>{z} — {ZONE_RISK[z]} risk</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Average Weekly Earning (₹)</label>
            <input className="form-input" type="number" min={1000} max={20000} value={form.avgWeeklyEarning}
              onChange={(e) => updateField("avgWeeklyEarning", e.target.value)} required />
          </div>

          {/* Live premium preview */}
          {(preview || form.avgWeeklyEarning) && (
            <div style={{ background: "var(--bg3)", borderRadius: 10, padding: 16, marginBottom: 20, border: "1px solid var(--border2)" }}>
              <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
                Premium Preview
              </div>
              <div className="grid-3" style={{ gap: 12 }}>
                {[
                  ["Weekly Premium", `₹${preview?.premium ?? parseFloat((form.avgWeeklyEarning * 0.018).toFixed(2))}`],
                  ["Max Coverage", `₹${preview?.coverage ?? parseFloat((form.avgWeeklyEarning * 0.8).toFixed(2))}`],
                  ["Hourly Rate", `₹${preview?.hourly ?? parseFloat((form.avgWeeklyEarning / 56).toFixed(2))}`],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, color: "var(--text3)" }}>{label}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, color: "var(--accent)" }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && <div style={{ color: "var(--red)", fontSize: 13, marginBottom: 12 }}>⚠ {error}</div>}

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register & Activate Coverage"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center", fontSize: 13, color: "var(--text2)" }}>
          Already registered? <Link to="/login">Login here</Link>
        </div>

        <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(239,68,68,.08)", borderRadius: 8, fontSize: 11, color: "var(--text3)" }}>
          ⚠ Coverage is for <strong>income loss only</strong>. Does not cover health, accidents, or vehicle repairs.
        </div>
      </div>
    </div>
  );
};

export default Register;
