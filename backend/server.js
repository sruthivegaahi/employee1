require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.set("trust proxy", true); // allow proxy IPs

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ DB connection error:", err.message));

// Routes
const authRoutes = require("./routes/auth");
const attendanceRoutes = require("./routes/attendance");
const userRoutes = require("./routes/users");
const calendarRoutes = require("./routes/calendar");
const leaderboardRoutes = require("./routes/leaderboard");
const workstackRoutes = require("./routes/workstack");

app.use("/api/users", userRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/workstack",workstackRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);

app.get("/", (req, res) => res.send("✅ Employee Tracking API Running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
