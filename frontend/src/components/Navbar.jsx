import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav
      style={{
        background: "linear-gradient(90deg, #1e3a8a, #2563eb)",
        color: "white",
        padding: "12px 40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      {/* Logo */}
      <Link
        to="/"
        style={{
          color: "white",
          textDecoration: "none",
          fontWeight: "700",
          fontSize: "1.3rem",
          letterSpacing: "0.5px",
        }}
      >
        Employee Tracker
      </Link>

      {/* Navigation Links */}
      <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
        {!user ? (
          <>
            <Link
              to="/login"
              style={{
                color: "white",
                textDecoration: "none",
                fontWeight: "500",
                transition: "0.3s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#bfdbfe")}
              onMouseLeave={(e) => (e.target.style.color = "white")}
            >
              Login
            </Link>

            <Link
              to="/register"
              style={{
                color: "#fff",
                textDecoration: "none",
                fontWeight: "500",
                padding: "6px 16px",
                borderRadius: "6px",
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.3)",
                transition: "0.3s",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#3b82f6";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "rgba(255,255,255,0.1)";
              }}
            >
              Register
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/dashboard"
              style={{
                color: "white",
                textDecoration: "none",
                fontWeight: "500",
                transition: "0.3s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#bfdbfe")}
              onMouseLeave={(e) => (e.target.style.color = "white")}
            >
              Dashboard
            </Link>

            <button
              onClick={handleLogout}
              style={{
                background: "linear-gradient(90deg,#ef4444,#dc2626)",
                border: "none",
                color: "white",
                padding: "6px 14px",
                cursor: "pointer",
                borderRadius: "6px",
                fontWeight: "500",
                transition: "0.3s",
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "scale(1.05)";
                e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "scale(1)";
                e.target.style.boxShadow = "none";
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
