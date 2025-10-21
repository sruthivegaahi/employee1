import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";
import dayjs from "dayjs";

export default function ManagerDashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [workData, setWorkData] = useState([]);
  const [selected, setSelected] = useState({ 1: null, 2: null, 3: null });
  const [winners, setWinners] = useState([]);

  const month = dayjs().format("YYYY-MM");

  useEffect(() => {
    loadEmployees();
    loadAttendance();
    loadWorkData();
    loadWinners();
  }, []);

  // 🔹 Load employees
  const loadEmployees = async () => {
    try {
      const res = await api.get("/users");
      setEmployees(res.data);
    } catch {
      Swal.fire("Error", "Failed to load employees", "error");
    }
  };

  // 🔹 Load attendance data
  const loadAttendance = async () => {
    try {
      const res = await api.get("/attendance/all");
      setAttendance(res.data);
    } catch {
      Swal.fire("Error", "Failed to load attendance", "error");
    }
  };

  // 🔹 Load all workstack data
  const loadWorkData = async () => {
    try {
      const res = await api.get("/workstack/all");
      setWorkData(res.data);
    } catch {
      Swal.fire("Error", "Failed to load work data", "error");
    }
  };

  // 🔹 Load winners
  const loadWinners = async () => {
    try {
      const res = await api.get(`/leaderboard/${month}`);
      setWinners(res.data?.winners || []);
    } catch {
      Swal.fire("Error", "Failed to load winners", "error");
    }
  };

  // 🔹 Assign leaderboard winners
  const assignWinners = async () => {
    if (!selected[1] || !selected[2] || !selected[3]) {
      Swal.fire("Warning", "Please select 1st, 2nd, and 3rd winners!", "warning");
      return;
    }

    const winners = Object.entries(selected).map(([pos, id]) => ({
      position: Number(pos),
      user: id,
    }));

    try {
      await api.post("/leaderboard", { month, winners });
      Swal.fire("Success", "Leaderboard updated successfully!", "success");
      loadWinners();
    } catch {
      Swal.fire("Error", "Failed to assign winners", "error");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        minWidth: "100vw",
        background: "linear-gradient(135deg, #1e3c72, #2a5298)",
        color: "white",
        padding: "40px 20px",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1
          style={{
            textAlign: "center",
            marginBottom: "30px",
            fontSize: "2rem",
            fontWeight: "600",
          }}
        >
          👨‍💼 Manager Dashboard
        </h1>

        {/* Attendance + Work Overview */}
        <div style={cardStyle}>
          <h2 style={cardTitle}>📋 Daily Employee Work & Attendance Log</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Login</th>
                  <th>Logout</th>
                  <th>Status</th>
                  <th>IP</th>
                  <th>Location</th>
                  <th>Work Tasks</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length > 0 ? (
                  attendance.map((a, index) => {
                    // 🔹 Find matching work entry
                    const work = workData.find(
                      (w) =>
                        w.user?._id === a.user?._id &&
                        w.date === a.date
                    );

                    return (
                      <tr key={a._id + "-" + index}>
                        <td>{a.user?.name || "N/A"}</td>
                        <td>{a.date}</td>
                        <td>
                          {a.loginTime
                            ? new Date(a.loginTime).toLocaleTimeString()
                            : "-"}
                        </td>
                        <td>
                          {a.logoutTime
                            ? new Date(a.logoutTime).toLocaleTimeString()
                            : "-"}
                        </td>
                        <td
                          style={{
                            color:
                              a.status === "Late"
                                ? "#ffcc00"
                                : a.status === "Absent"
                                ? "#ff6666"
                                : "#90ee90",
                          }}
                        >
                          {a.status}
                        </td>
                        <td>{a.loginIP || "N/A"}</td>
                        <td>
                          {a.loginGeo
                            ? `${a.loginGeo.lat?.toFixed(2)}, ${a.loginGeo.lng?.toFixed(2)}`
                            : "N/A"}
                        </td>
                        <td>
                          {work?.items?.length > 0 ? (
                            <ul style={{ margin: 0, paddingLeft: "15px" }}>
                              {work.items.map((task, i) => (
                                <li key={i}>{task}</li>
                              ))}
                            </ul>
                          ) : (
                            <span style={{ opacity: 0.7 }}>No tasks</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" style={{ textAlign: "center", padding: "15px" }}>
                      No attendance/work data found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Leaderboard Section */}
        <div style={{ ...cardStyle, marginTop: "30px" }}>
          <h2 style={cardTitle}>🏆 Assign Monthly Winners ({month})</h2>
          {employees.length === 0 ? (
            <p style={{ textAlign: "center" }}>No employees found.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>1st</th>
                    <th>2nd</th>
                    <th>3rd</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((e) => (
                    <tr key={e._id}>
                      <td>{e.name}</td>
                      <td>{e.email}</td>
                      <td>
                        <input
                          type="radio"
                          name="first"
                          onChange={() => setSelected({ ...selected, 1: e._id })}
                        />
                      </td>
                      <td>
                        <input
                          type="radio"
                          name="second"
                          onChange={() => setSelected({ ...selected, 2: e._id })}
                        />
                      </td>
                      <td>
                        <input
                          type="radio"
                          name="third"
                          onChange={() => setSelected({ ...selected, 3: e._id })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <button
              onClick={assignWinners}
              style={buttonStyle}
              onMouseOver={(e) => (e.target.style.opacity = "0.9")}
              onMouseOut={(e) => (e.target.style.opacity = "1")}
            >
              Save Leaderboard
            </button>
          </div>

          {/* Current Winners */}
          <div style={{ marginTop: "30px" }}>
            <h3 style={{ fontSize: "1.2rem", borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
              🏅 Current Winners
            </h3>
            {winners.length > 0 ? (
              <ol style={{ marginTop: "10px", paddingLeft: "20px" }}>
                {winners.map((w) => (
                  <li key={w.user._id}>
                    {w.user.name} — Position {w.position}
                  </li>
                ))}
              </ol>
            ) : (
              <p style={{ opacity: 0.8 }}>No winners assigned yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Styles */
const cardStyle = {
  background: "rgba(255, 255, 255, 0.12)",
  backdropFilter: "blur(10px)",
  borderRadius: "16px",
  padding: "25px",
  boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
};

const cardTitle = {
  marginBottom: "15px",
  fontSize: "1.4rem",
  borderBottom: "2px solid rgba(255,255,255,0.2)",
  paddingBottom: "8px",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  background: "rgba(255,255,255,0.05)",
  borderRadius: "10px",
  overflow: "hidden",
};

const buttonStyle = {
  background: "linear-gradient(90deg, #00c6ff, #0072ff)",
  border: "none",
  padding: "12px 24px",
  borderRadius: "8px",
  color: "#fff",
  fontWeight: "bold",
  cursor: "pointer",
  transition: "0.3s",
  fontSize: "1rem",
};
