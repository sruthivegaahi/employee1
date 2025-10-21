import React from "react";
import EmployeeDashboard from "./dashboards/EmployeeDashboard";
import ManagerDashboard from "./dashboards/ManagerDashboard";
import HRDashboard from "./dashboards/HRDashboard";
import ManagementDashboard from "./dashboards/ManagementDashboard";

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
