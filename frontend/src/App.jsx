import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Attendance from "./pages/Attendance";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

// ✅ Wrapper to hide Navbar on auth pages
function Layout({ children }) {
  const location = useLocation();
  const hideNavbar = ["/login", "/register"].includes(location.pathname);
  return (
    <>
      {!hideNavbar && <Navbar />}
      {children}
    </>
  );
}

export default function App() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <Router>
      <Layout>
        <Routes>
          {/* 🏠 Home Page */}
          <Route path="/" element={<Home />} />

          {/* 🔐 Auth Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ✅ Protected Role-Based Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={["Employee", "Manager", "HR", "Management"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* 👷 Employee Attendance */}
          <Route
            path="/attendance"
            element={
              <ProtectedRoute roles={["Employee"]}>
                <Attendance />
              </ProtectedRoute>
            }
          />


          {/* 🌍 Catch-All Route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
}
