import React, { useState, useEffect } from "react";
import api from "../api";
import Swal from "sweetalert2";

export default function Attendance() {
  const [tasks, setTasks] = useState([""]);
  const [records, setRecords] = useState([]);
  const [time, setTime] = useState(new Date());
  const [ip, setIp] = useState("Fetching...");

  // 🕒 Update real-time clock
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // 💻 Fetch System IP (Local IP)
  useEffect(() => {
    const getLocalIP = async () => {
      try {
        // Use a WebRTC trick to get system LAN IP
        const pc = new RTCPeerConnection({ iceServers: [] });
        pc.createDataChannel("");
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer))
          .catch(() => setIp("Unavailable"));
        pc.onicecandidate = (event) => {
          if (event && event.candidate && event.candidate.candidate) {
            const parts = event.candidate.candidate.split(" ");
            const ipAddr = parts.find((part) => part.match(/\b\d{1,3}(\.\d{1,3}){3}\b/));
            if (ipAddr) {
              setIp(ipAddr);
              pc.close();
            }
          }
        };
      } catch {
        setIp("Unavailable");
      }
    };
    getLocalIP();
  }, []);

  // ➕ Add new task
  const addTask = () => setTasks([...tasks, ""]);

  // 📝 Update existing task
  const updateTask = (val, i) => {
    const copy = [...tasks];
    copy[i] = val;
    setTasks(copy);
  };

  // 🌍 Get Geolocation
  const getGeo = () =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err)
      );
    });

  // 🕒 Time restriction logic
  const hours = time.getHours() + time.getMinutes() / 60;
  const isLoginTime = hours >= 8 && hours <= 10.5; // 8:00–10:30 AM
  const isLogoutTime = hours >= 17.5 && hours <= 19.5; // 5:30–7:30 PM

  // ✅ Handle Login
  const handleLogin = async () => {
    if (!isLoginTime) {
      Swal.fire("Error", "Login allowed only between 8:00–10:30 AM", "error");
      return;
    }

    if (tasks.every((t) => !t.trim())) {
      Swal.fire("Error", "Please enter at least one task!", "error");
      return;
    }

    try {
      const geo = await getGeo();
      const res = await api.post("/attendance/login", {
        ip,
        geo,
        items: tasks.filter((t) => t.trim() !== ""),
      });

      Swal.fire(
        "Success",
        res.data.message + (res.data.note ? ` (${res.data.note})` : ""),
        "success"
      );
      setTasks([""]); // clear tasks after submission
      fetchRecords();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Login failed", "error");
    }
  };

  // ✅ Handle Logout
  const handleLogout = async () => {
    if (!isLogoutTime) {
      Swal.fire("Error", "Logout allowed only between 5:30–7:30 PM", "error");
      return;
    }

    try {
      const geo = await getGeo();
      const res = await api.post("/attendance/logout", { ip, geo });
      Swal.fire("Success", res.data.message, "success");
      fetchRecords();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Logout failed", "error");
    }
  };

  // 📋 Fetch Attendance Records
  const fetchRecords = async () => {
    try {
      const res = await api.get("/attendance/me");
      setRecords(res.data);
    } catch {
      Swal.fire("Error", "Failed to fetch attendance records", "error");
    }
  };

  // Fetch records once on mount
  useEffect(() => {
    fetchRecords();
  }, []);

  return (
    <div className="container py-4">
      <h2 className="text-center text-primary mb-3">🕒 Employee Attendance</h2>

      <div className="text-center text-muted mb-4">
        <p>Current Time: {time.toLocaleTimeString()}</p>
        <p>System IP: {ip}</p>
      </div>

      {/* Work Tasks Input */}
      <div className="card p-3 shadow-sm">
        <h5>🧰 Today's Work Tasks</h5>
        {tasks.map((t, i) => (
          <input
            key={i}
            value={t}
            onChange={(e) => updateTask(e.target.value, i)}
            placeholder={`Task ${i + 1}`}
            className="form-control my-2"
          />
        ))}
        <button className="btn btn-sm btn-outline-primary" onClick={addTask}>
          + Add Task
        </button>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 d-flex justify-content-center gap-3">
        <button
          className="btn btn-success"
          onClick={handleLogin}
          disabled={!isLoginTime}
        >
          ✅ Login
        </button>
        <button
          className="btn btn-danger"
          onClick={handleLogout}
          disabled={!isLogoutTime}
        >
          🚪 Logout
        </button>
        <button className="btn btn-secondary" onClick={fetchRecords}>
          📅 View Attendance
        </button>
      </div>

      {/* Attendance Records */}
      {records.length > 0 && (
        <div className="mt-5">
          <h5 className="text-center mb-3">📊 Your Attendance History</h5>
          <div className="table-responsive">
            <table className="table table-bordered text-center align-middle">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Login</th>
                  <th>Logout</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r._id}>
                    <td>{r.date}</td>
                    <td>
                      {r.loginTime
                        ? new Date(r.loginTime).toLocaleTimeString()
                        : "-"}
                    </td>
                    <td>
                      {r.logoutTime
                        ? new Date(r.logoutTime).toLocaleTimeString()
                        : "-"}
                    </td>
                    <td
                      style={{
                        color:
                          r.status === "Late"
                            ? "#ffcc00"
                            : r.status === "Absent"
                            ? "#ff6666"
                            : "#4CAF50",
                        fontWeight: "bold",
                      }}
                    >
                      {r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
