import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

export default function HRDashboard() {
  const [attendance, setAttendance] = useState([]);
  const [workData, setWorkData] = useState([]);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    title: "",
    date: "",
    type: "Holiday",
    description: "",
  });

  useEffect(() => {
    loadAttendance();
    loadWork();
    loadEvents();
  }, []);

  // 🔹 Load attendance
  const loadAttendance = async () => {
    try {
      const res = await api.get("/attendance/all");
      setAttendance(res.data);
    } catch {
      Swal.fire("Error", "Failed to load attendance data", "error");
    }
  };

  // 🔹 Load all workstack data
  const loadWork = async () => {
    try {
      const res = await api.get("/workstack/all");
      setWorkData(res.data);
    } catch {
      Swal.fire("Error", "Failed to load workstack data", "error");
    }
  };

  // 🔹 Load calendar events
  const loadEvents = async () => {
    const res = await api.get("/calendar");
    setEvents(res.data);
  };

  // 🔹 Add event
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/calendar", form);
      Swal.fire("Success", "Event Added Successfully!", "success");
      setForm({ title: "", date: "", type: "Holiday", description: "" });
      loadEvents();
    } catch {
      Swal.fire("Error", "Failed to add event", "error");
    }
  };

  // 🔹 Delete event
  const remove = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the event!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await api.delete(`/calendar/${id}`);
        Swal.fire("Deleted!", "Event has been removed.", "success");
        loadEvents();
      }
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        minWidth: "100vw",
        background: "linear-gradient(135deg, #00b4db, #0083b0)",
        padding: "40px 20px",
        color: "white",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", marginBottom: "30px", fontSize: "2rem" }}>
          🌟 HR Dashboard
        </h1>

        {/* Attendance Overview */}
        <div style={cardStyle}>
          <h2 style={cardTitle}>📋 Employee Work & Attendance Overview</h2>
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
                  <th>Tasks</th>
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
                              {work.items.map((t, i) => (
                                <li key={i}>{t}</li>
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
                      No attendance/work records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Event Form */}
        <div style={{ marginTop: "30px", ...cardStyle }}>
          <h2 style={cardTitle}>➕ Add New Event / Holiday</h2>
          <form
            onSubmit={handleCreate}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "15px",
            }}
          >
            <input
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              style={inputStyle}
              required
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              style={inputStyle}
              required
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              style={inputStyle}
            >
              <option>Holiday</option>
              <option>Event</option>
            </select>
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={inputStyle}
            />
            <button type="submit" style={buttonStyle}>
              Add Event
            </button>
          </form>
        </div>

        {/* Events List */}
        <div style={{ marginTop: "30px", ...cardStyle }}>
          <h2 style={cardTitle}>📅 Upcoming Events & Holidays</h2>
          {events.length === 0 ? (
            <p>No events found.</p>
          ) : (
            <ul style={{ listStyle: "none", paddingLeft: 0 }}>
              {events.map((e) => (
                <li
                  key={e._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: "10px",
                    padding: "12px 15px",
                    marginBottom: "10px",
                  }}
                >
                  <div>
                    <strong>{e.date}</strong> — {e.title}{" "}
                    <span style={{ opacity: 0.8 }}>({e.type})</span>
                    <br />
                    <small style={{ opacity: 0.7 }}>{e.description}</small>
                  </div>

                  <button
                    onClick={() => remove(e._id)}
                    style={{
                      background: "crimson",
                      border: "none",
                      color: "white",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* 🎨 Styles */
const cardStyle = {
  background: "rgba(255, 255, 255, 0.12)",
  backdropFilter: "blur(10px)",
  borderRadius: "16px",
  padding: "25px",
  boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
};

const cardTitle = {
  marginBottom: "20px",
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

const inputStyle = {
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  fontSize: "1rem",
  background: "rgba(255,255,255,0.9)",
  color: "#333",
};

const buttonStyle = {
  gridColumn: "1 / -1",
  background: "#00c6ff",
  color: "#fff",
  border: "none",
  padding: "10px 20px",
  borderRadius: "8px",
  fontWeight: "bold",
  fontSize: "1rem",
  cursor: "pointer",
  transition: "0.3s",
};
