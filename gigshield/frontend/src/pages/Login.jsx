import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginWorker } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ mobile: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await loginWorker(form);
      login(data.token, data.worker);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🛡️ GigShield</div>
        <div className="auth-sub">Login to your coverage dashboard</div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <input className="form-input" placeholder="9876543210"
              value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="Your password"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>

          {error && <div style={{ color: "var(--red)", fontSize: 13, marginBottom: 12 }}>⚠ {error}</div>}

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login & Start Session"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center", fontSize: 13, color: "var(--text2)" }}>
          New here? <Link to="/register">Register as a delivery partner</Link>
        </div>

        {/* Demo hint */}
        <div style={{ marginTop: 24, padding: "12px 14px", background: "var(--bg3)", borderRadius: 8, fontSize: 12, color: "var(--text3)", borderLeft: "3px solid var(--accent)" }}>
          <strong style={{ color: "var(--accent)" }}>Demo tip:</strong> Register first, then login. After login your session starts automatically and disruption claims will be processed in real time.
        </div>
      </div>
    </div>
  );
};

export default Login;
