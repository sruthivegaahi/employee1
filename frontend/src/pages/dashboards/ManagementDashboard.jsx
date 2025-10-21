import React, { useEffect, useState } from "react";
import api from "../../api";
import { Trophy, Users, CalendarDays, ClipboardList, Clock, Briefcase } from "lucide-react";

export default function ManagementDashboard() {
  const [users, setUsers] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [events, setEvents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [work, setWork] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const month = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const u = await api.get("/users");
      setUsers(u.data);

      const l = await api.get(`/leaderboard/${month}`);
      setLeaders(l.data?.winners || []);

      const c = await api.get("/calendar");
      setEvents(c.data);

      const a = await api.get("/attendance/all");
      setAttendance(a.data);

      const w = await api.get("/workstack/all");
      setWork(w.data);

      const lv = await api.get("/leaves");
      setLeaves(lv.data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  return (
    <div className="dashboard-container">
      <style>{`
        .dashboard-container {
          width: 100vw;
          min-height: 100vh;
          background: linear-gradient(135deg, #f9fafb, #e0f2fe, #dbeafe);
          padding: 40px 60px;
          box-sizing: border-box;
          color: #1f2937;
          font-family: 'Poppins', sans-serif;
        }
        .dashboard-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .dashboard-header h1 {
          font-size: 2.5rem;
          font-weight: 800;
          color: #1f2937;
        }
        .dashboard-header p {
          color: #6b7280;
          font-size: 1.1rem;
        }
        .card-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
          margin-bottom: 60px;
        }
        .info-card {
          background: white;
          border-radius: 20px;
          padding: 25px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 8px 16px rgba(0,0,0,0.06);
        }
        .icon { padding: 15px; border-radius: 50%; display: flex; }
        .blue { background-color: rgba(59,130,246,0.15); color: #2563eb; }
        .yellow { background-color: rgba(250,204,21,0.15); color: #ca8a04; }
        .green { background-color: rgba(34,197,94,0.15); color: #16a34a; }
        .purple { background-color: rgba(168,85,247,0.15); color: #7e22ce; }
        .orange { background-color: rgba(249,115,22,0.15); color: #c2410c; }
        .content-section {
          background: white;
          border-radius: 16px;
          padding: 30px;
          margin-bottom: 40px;
          box-shadow: 0 8px 16px rgba(0,0,0,0.06);
        }
        .content-section h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 20px;
          color: #1e3a8a;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          background: #f9fafb;
          border-radius: 10px;
          overflow: hidden;
        }
        th, td {
          padding: 10px 15px;
          text-align: left;
          border-bottom: 1px solid #e5e7eb;
        }
        th {
          background: #eff6ff;
          color: #1e3a8a;
          font-weight: 600;
        }
        tr:hover {
          background: #f3f4f6;
        }
        .empty {
          text-align: center;
          color: #9ca3af;
          font-style: italic;
          padding: 20px;
        }
      `}</style>

      {/* Header */}
      <header className="dashboard-header">
        <h1>Management Dashboard</h1>
        <p>📊 Read-only Strategic Overview</p>
      </header>

      {/* Summary Cards */}
      <section className="card-grid">
        <div className="info-card">
          <div className="icon blue"><Users size={28} /></div>
          <div><p>Total Employees</p><h2>{users.length}</h2></div>
        </div>

        <div className="info-card">
          <div className="icon yellow"><Trophy size={28} /></div>
          <div><p>Leaderboard Month</p><h2>{month}</h2></div>
        </div>

        <div className="info-card">
          <div className="icon green"><CalendarDays size={28} /></div>
          <div><p>Total Events</p><h2>{events.length}</h2></div>
        </div>

        <div className="info-card">
          <div className="icon purple"><Clock size={28} /></div>
          <div><p>Attendance Records</p><h2>{attendance.length}</h2></div>
        </div>

        <div className="info-card">
          <div className="icon orange"><Briefcase size={28} /></div>
          <div><p>Total Work Entries</p><h2>{work.length}</h2></div>
        </div>
      </section>

      {/* 🏆 Leaderboard */}
      <section className="content-section">
        <h2>🏆 Leaderboard ({month})</h2>
        {leaders.length ? (
          <table>
            <thead>
              <tr><th>Employee</th><th>Position</th></tr>
            </thead>
            <tbody>
              {leaders.map((w) => (
                <tr key={w.user._id}>
                  <td>{w.user.name}</td>
                  <td>{w.position}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="empty">No winners assigned yet.</p>}
      </section>

      {/* 📋 Attendance Overview */}
      <section className="content-section">
        <h2>📋 Attendance Overview</h2>
        {attendance.length ? (
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Date</th><th>Login</th><th>Logout</th><th>Status</th><th>IP</th><th>Location</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a) => (
                <tr key={a._id}>
                  <td>{a.user?.name}</td>
                  <td>{a.date}</td>
                  <td>{a.loginTime ? new Date(a.loginTime).toLocaleTimeString() : "-"}</td>
                  <td>{a.logoutTime ? new Date(a.logoutTime).toLocaleTimeString() : "-"}</td>
                  <td>{a.status}</td>
                  <td>{a.loginIP || "N/A"}</td>
                  <td>{a.loginGeo ? `${a.loginGeo.lat.toFixed(2)}, ${a.loginGeo.lng.toFixed(2)}` : "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="empty">No attendance records found.</p>}
      </section>

      {/* 🧰 Work Overview */}
      <section className="content-section">
        <h2>🧰 Employee Work Status</h2>
        {work.length ? (
          <table>
            <thead>
              <tr><th>Employee</th><th>Date</th><th>Tasks</th></tr>
            </thead>
            <tbody>
              {work.map((w) => (
                <tr key={w._id}>
                  <td>{w.attendance?.user?.name}</td>
                  <td>{w.date}</td>
                  <td>{w.items?.map((t, i) => (
                    <div key={i}>• {t}</div>
                  ))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="empty">No work records found.</p>}
      </section>

      {/* 🏖️ Leave Overview */}
      <section className="content-section">
        <h2>🏖️ Leave Requests Overview</h2>
        {leaves.length ? (
          <table>
            <thead>
              <tr><th>Employee</th><th>Date</th><th>Reason</th><th>Status</th></tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l._id}>
                  <td>{l.user?.name}</td>
                  <td>{l.date}</td>
                  <td>{l.reason}</td>
                  <td>{l.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="empty">No leave requests found.</p>}
      </section>
    </div>
  );
}
