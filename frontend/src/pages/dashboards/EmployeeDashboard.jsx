import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

export default function EmployeeDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [attendance, setAttendance] = useState([]);
  const [lop, setLop] = useState(0);
  const [events, setEvents] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [tasks, setTasks] = useState([""]);
  const [ip, setIp] = useState("");
  const [time, setTime] = useState(new Date());
  const [todayWork, setTodayWork] = useState(null);

  const month = new Date().toISOString().slice(0, 7);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    loadAttendance();
    loadCalendar();
    loadLeaderboard();
    loadTodayWork();
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 🧠 Fetch system IP from backend
  useEffect(() => {
    api
      .get("/attendance/system-ip")
      .then((res) => setIp(res.data.ip))
      .catch(() => setIp("Unavailable"));
  }, []);

  // 🔹 Load attendance
  const loadAttendance = async () => {
    try {
      const res = await api.get("/attendance/me");
      setAttendance(res.data);
      const late = res.data.filter((a) => a.status === "Late");
      setLop(Math.floor(late.length / 3));
    } catch (err) {
      console.error("Attendance load failed:", err);
    }
  };

  // 🔹 Load calendar events
  const loadCalendar = async () => {
    try {
      const res = await api.get("/calendar");
      setEvents(res.data);
    } catch {}
  };

  // 🔹 Load leaderboard
  const loadLeaderboard = async () => {
    try {
      const res = await api.get(`/leaderboard/${month}`);
      setLeaders(res.data?.winners || []);
    } catch {}
  };

  // 🔹 Load today's work tasks
  const loadTodayWork = async () => {
    try {
      const res = await api.get("/workstack/me");
      const todayStack = res.data.find((w) => w.date === today);
      if (todayStack) {
        setTodayWork(todayStack);
        setTasks(todayStack.items || [""]);
      }
    } catch (err) {
      console.error("Workstack load failed:", err);
    }
  };

  const addTask = () => setTasks([...tasks, ""]);
  const updateTask = (val, i) => {
    const copy = [...tasks];
    copy[i] = val;
    setTasks(copy);
  };

  // 📍 Get Geo Location
  const getGeo = () =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err)
      );
    });

  // 🕒 Time logic for login/logout
  const hours = time.getHours() + time.getMinutes() / 60;
  const isLoginTime = hours >= 8 && hours <= 10.5; // 8:00–10:30
  const isLogoutTime = hours >= 17.5 && hours <= 19.5; // 5:30–7:30

  // ✅ Create work once after login
  const handleCreateWork = async () => {
    if (tasks.every((t) => !t.trim())) {
      Swal.fire("Error", "Please enter at least one task!", "error");
      return;
    }
    try {
      const res = await api.post("/workstack/save", {
        items: tasks.filter((t) => t.trim() !== ""),
      });
      Swal.fire("Success", res.data.message || "Work added!", "success");
      loadTodayWork();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Add failed", "error");
    }
  };

  // ✅ Update work anytime
  const handleUpdateWork = async () => {
    if (tasks.every((t) => !t.trim())) {
      Swal.fire("Error", "Please enter at least one task!", "error");
      return;
    }
    try {
      const res = await api.put("/workstack/update", {
        date: today,
        items: tasks.filter((t) => t.trim() !== ""),
      });
      Swal.fire("Success", res.data.message || "Work updated!", "success");
      loadTodayWork();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Update failed", "error");
    }
  };

  // ✅ Login
  const handleLogin = async () => {
    try {
      const geo = await getGeo();
      const res = await api.post("/attendance/login", { ip, geo });
      Swal.fire("Success", res.data.message, "success");
      loadAttendance();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Login failed", "error");
    }
  };

  // ✅ Logout
  const handleLogout = async () => {
    try {
      const geo = await getGeo();
      const res = await api.post("/attendance/logout", { ip, geo });
      Swal.fire("Success", res.data.message, "success");
      loadAttendance();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Logout failed", "error");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        minWidth: "100vw",
        background: "linear-gradient(135deg, #1e3c72, #2a5298)",
        padding: "40px 20px",
        color: "white",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <h1 style={{ fontSize: "2.2rem", marginBottom: "5px" }}>
            Welcome, {user.name} 👋
          </h1>
          <p style={{ fontSize: "1.1rem", opacity: 0.9 }}>
            Designation: {user.designation}
          </p>
          <p style={{ opacity: 0.8 }}>
            Time: {time.toLocaleTimeString()} <br />
            System IP: {ip}
          </p>
        </div>

        {/* Work Tasks */}
        <div style={cardStyle}>
          <h2 style={cardTitle}>🧰 My Work Tasks ({today})</h2>
          {tasks.map((t, i) => (
            <input
              key={`task-${i}`}
              value={t}
              onChange={(e) => updateTask(e.target.value, i)}
              placeholder={`Task ${i + 1}`}
              className="form-control my-2"
            />
          ))}
          {!todayWork && (
            <button onClick={addTask} className="btn btn-sm btn-outline-light mb-3">
              + Add Task
            </button>
          )}
          <br />
          {!todayWork ? (
            <button className="btn btn-success" onClick={handleCreateWork}>
              Save Today’s Tasks
            </button>
          ) : (
            <button className="btn btn-warning" onClick={handleUpdateWork}>
              ✏️ Update Tasks
            </button>
          )}
        </div>

        {/* Attendance Section */}
        <div style={{ ...cardStyle, marginTop: "25px" }}>
          <h2 style={cardTitle}>🕒 Attendance</h2>

          <button
            className="btn btn-success me-2"
            onClick={handleLogin}
            disabled={!isLoginTime}
          >
            Login
          </button>

          <button
            className="btn btn-danger"
            onClick={handleLogout}
            disabled={!isLogoutTime}
          >
            Logout
          </button>

          {!isLoginTime && (
            <p style={{ marginTop: "10px", color: "#ffd700" }}>
              ⏰ Login allowed only between 8:00 AM and 10:30 AM
            </p>
          )}
          {!isLogoutTime && (
            <p style={{ marginTop: "5px", color: "#ff9999" }}>
              ⏰ Logout allowed only between 5:30 PM and 7:30 PM
            </p>
          )}
        </div>

        {/* Summary */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "25px",
            marginTop: "30px",
          }}
        >
          {/* Attendance */}
          <div style={cardStyle}>
            <h2 style={cardTitle}>📅 My Attendance</h2>
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Login</th>
                    <th>Logout</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a, i) => (
                    <tr key={`${a._id}-${i}`}>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: "10px", fontWeight: "bold" }}>
              LOP Count: <span style={{ color: "#ffd700" }}>{lop}</span>
            </p>
          </div>

          {/* Leaderboard */}
          <div style={cardStyle}>
            <h2 style={cardTitle}>🏆 Leaderboard ({month})</h2>
            {leaders.length > 0 ? (
              <ol style={{ paddingLeft: "20px" }}>
                {leaders.map((w) => (
                  <li
                    key={`leader-${w.user._id}`}
                    style={{
                      marginBottom: "8px",
                      fontWeight: "500",
                      color: w.position === 1 ? "#ffd700" : "white",
                    }}
                  >
                    {w.user.name}{" "}
                    <span style={{ opacity: 0.8 }}>({w.position})</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p>No leaderboard data yet.</p>
            )}
          </div>

          {/* Events */}
          <div style={cardStyle}>
            <h2 style={cardTitle}>🎉 Upcoming Events</h2>
            {events.length ? (
              <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                {events.map((e) => (
                  <li
                    key={`event-${e._id}`}
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      padding: "10px 12px",
                      marginBottom: "8px",
                    }}
                  >
                    <b>{e.date}</b> — {e.title}{" "}
                    <span style={{ opacity: 0.8 }}>({e.type})</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No events.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Styles */
const cardStyle = {
  background: "rgba(255,255,255,0.12)",
  backdropFilter: "blur(10px)",
  borderRadius: "16px",
  padding: "20px",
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
