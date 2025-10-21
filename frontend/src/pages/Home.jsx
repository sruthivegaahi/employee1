import React from "react";
import { Link, Navigate } from "react-router-dom";

export default function Home() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "#fff" }}>
      {/* Hero Section */}
      <section
        className="d-flex align-items-center justify-content-center"
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, rgba(37,99,235,0.25), rgba(15,23,42,1))",
          position: "relative",
          overflow: "hidden",
          width: "100vw",
        }}
      >
        {/* Background Image Overlay */}
        <div
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1350&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            position: "absolute",
            inset: 0,
            opacity: 0.15,
          }}
        />

        {/* Content */}
        <div className="container position-relative">
          <div className="row align-items-center justify-content-between">
            {/* Left content */}
            <div className="col-lg-6">
              <h1
                className="fw-bold mb-3"
                style={{
                  fontSize: "3rem",
                  background: "linear-gradient(90deg,#60a5fa,#93c5fd)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Smarter Employee Management
              </h1>

              <p className="lead text-light opacity-75 mb-4">
                Track attendance, assign tasks, and monitor performance — all in
                one modern dashboard.
              </p>

              <div className="d-flex gap-3 flex-wrap">
                <Link
                  to="/register"
                  className="btn btn-primary btn-lg px-4"
                  style={{
                    borderRadius: "10px",
                    background: "linear-gradient(90deg,#3b82f6,#2563eb)",
                  }}
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline-light btn-lg px-4"
                  style={{ borderRadius: "10px" }}
                >
                  Login
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5" style={{ backgroundColor: "#1e293b" }}>
        <div className="container text-center">
          <h2 className="fw-bold mb-4 text-primary">Powerful Features</h2>
          <p className="text-light opacity-75 mb-5">
            Everything you need to manage your workforce efficiently.
          </p>

          <div className="row g-4">
            {[
              {
                icon: "👥",
                title: "Employee Directory",
                desc: "View and manage all employees in one central place.",
              },
              {
                icon: "🕒",
                title: "Attendance Tracking",
                desc: "Track check-ins and leaves in real-time.",
              },
              {
                icon: "📊",
                title: "Performance Reports",
                desc: "Analyze employee productivity and team insights.",
              },
              {
                icon: "📝",
                title: "Task Management",
                desc: "Assign, monitor, and review team progress easily.",
              },
            ].map((f, i) => (
              <div key={i} className="col-md-3">
                <div
                  className="p-4 rounded-4 h-100"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    transition: "transform 0.3s, box-shadow 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-8px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 25px rgba(37,99,235,0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={{ fontSize: "2rem" }}>{f.icon}</div>
                  <h5 className="fw-semibold mt-3 mb-2 text-light">{f.title}</h5>
                  <p className="text-secondary small">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-secondary py-4 border-top border-secondary small">
        © {new Date().getFullYear()} Employee Tracker — Built with MERN Stack
      </footer>
    </div>
  );
}
