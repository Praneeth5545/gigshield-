import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { worker, sessionActive, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        🛡️ GigShield
        <span>| DEVTrails 2026</span>
      </div>

      <div className="navbar-right">
        {worker && (
          <>
            {sessionActive && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text2)" }}>
                <div className="session-dot" />
                Session Active
              </div>
            )}
            <span style={{ fontSize: 13, color: "var(--text2)" }}>
              {worker.platform} · {worker.deliveryZone}
            </span>
            <Link to="/admin" className="btn btn-secondary btn-sm">Admin</Link>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
        {!worker && (
          <>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
