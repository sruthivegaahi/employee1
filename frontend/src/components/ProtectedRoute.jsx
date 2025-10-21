import React from "react";
import EmployeeDashboard from "../pages/dashboards/EmployeeDashboard";
import ManagerDashboard from "../pages/dashboards/ManagerDashboard";
import HRDashboard from "../pages/dashboards/HRDashboard";
import ManagementDashboard from "../pages/dashboards/ManagementDashboard";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) return null;

  switch (user.role) {
    case "Manager":
      return <ManagerDashboard />;
    case "HR":
      return <HRDashboard />;
    case "Management":
      return <ManagementDashboard />;
    default:
      return <EmployeeDashboard />;
  }
}
