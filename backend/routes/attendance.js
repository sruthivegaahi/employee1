const express = require("express");
const router = express.Router();
const moment = require("moment-timezone");
const os = require("os");
const { protect } = require("../middleware/auth");
const Attendance = require("../models/Attendance");
const WorkStack = require("../models/WorkStack");
const LOP = require("../models/LOP");

/* -------------------------------
   🧠 Helper Functions
--------------------------------*/

// ✅ Get Local (System) IP Address — e.g., 192.168.x.x
const getSystemIP = () => {
  const interfaces = os.networkInterfaces();
  for (const name in interfaces) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "Unknown";
};

/* -------------------------------
   🕒 LOGIN ATTENDANCE
--------------------------------*/
router.post("/login", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { geo, items } = req.body;
    const now = moment().tz("Asia/Kolkata");
    const dateKey = now.format("YYYY-MM-DD");
    const loginIP = getSystemIP();

    // Check login time window (8:00 AM - 10:30 AM)
    const loginStart = moment.tz(`${dateKey} 08:00`, "YYYY-MM-DD HH:mm", "Asia/Kolkata");
    const loginEnd = moment.tz(`${dateKey} 10:30`, "YYYY-MM-DD HH:mm", "Asia/Kolkata");

    if (now.isBefore(loginStart) || now.isAfter(loginEnd)) {
      return res.status(400).json({
        message: "⏰ Login allowed only between 8:00 AM and 10:30 AM.",
      });
    }

    // Check if already logged in today
    let att = await Attendance.findOne({ user: userId, date: dateKey });
    if (att && att.loginTime)
      return res.status(400).json({ message: "Already logged in." });

    let status = "Present";
    let note = null;

    // ✅ LOP Logic
    if (now.isAfter(loginEnd)) {
      status = "Late";
      let lop = await LOP.findOne({ user: userId });
      if (!lop) lop = await LOP.create({ user: userId });

      lop.lateCount += 1;

      if (lop.lateCount >= 3) {
        lop.lopCount += 1;
        lop.lateCount = 0;
        note = "⚠️ LOP applied (3 late logins)";
      } else {
        note = `⚠️ Late login ${lop.lateCount}/3`;
      }
      await lop.save();
    }

    // ✅ Create attendance entry
    if (!att) {
      att = await Attendance.create({
        user: userId,
        date: dateKey,
        loginTime: now.toDate(),
        loginIP,
        loginGeo: geo,
        status,
      });
    }

    // ✅ Create linked work stack if provided
    if (items?.length) {
      await WorkStack.create({ attendance: att._id, items });
    }

    res.json({ message: "✅ Login recorded successfully", note, attendance: att });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* -------------------------------
   🚪 LOGOUT ATTENDANCE
--------------------------------*/
router.post("/logout", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { geo } = req.body;
    const now = moment().tz("Asia/Kolkata");
    const dateKey = now.format("YYYY-MM-DD");
    const logoutIP = getSystemIP();

    // Check logout time window (5:30 PM - 7:30 PM)
    const logoutStart = moment.tz(`${dateKey} 17:30`, "YYYY-MM-DD HH:mm", "Asia/Kolkata");
    const logoutEnd = moment.tz(`${dateKey} 19:30`, "YYYY-MM-DD HH:mm", "Asia/Kolkata");

    if (now.isBefore(logoutStart) || now.isAfter(logoutEnd)) {
      return res.status(400).json({
        message: "⏰ Logout allowed only between 5:30 PM and 7:30 PM.",
      });
    }

    let att = await Attendance.findOne({ user: userId, date: dateKey });
    if (!att) return res.status(400).json({ message: "No login found." });
    if (att.logoutTime)
      return res.status(400).json({ message: "Already logged out." });

    att.logoutTime = now.toDate();
    att.logoutIP = logoutIP;
    att.logoutGeo = geo;
    await att.save();

    res.json({ message: "✅ Logout recorded successfully", attendance: att });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* -------------------------------
   👤 GET MY ATTENDANCE
--------------------------------*/
router.get("/me", protect, async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user._id })
      .sort({ date: -1 })
      .lean();
    res.json(records);
  } catch (err) {
    console.error("Fetch my attendance error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* -------------------------------
   🧾 GET ALL ATTENDANCE + WORKSTACK
--------------------------------*/
router.get("/all", protect, async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("user", "name email designation role")
      .sort({ date: -1 })
      .lean();

    const attIds = records.map((r) => r._id);
    const workStacks = await WorkStack.find({ attendance: { $in: attIds } })
      .select("attendance items")
      .lean();

    const enriched = records.map((r) => ({
      ...r,
      workItems:
        workStacks.find((w) => w.attendance.toString() === r._id.toString())
          ?.items || [],
    }));

    res.json(enriched);
  } catch (err) {
    console.error("Attendance fetch error:", err);
    res.status(500).json({ message: "Failed to load attendance records" });
  }
});

/* -------------------------------
   🖥️ GET SYSTEM (LOCAL) IP ADDRESS
--------------------------------*/
router.get("/system-ip", (req, res) => {
  try {
    const interfaces = os.networkInterfaces();
    let systemIP = "Unknown";

    for (const name in interfaces) {
      for (const iface of interfaces[name]) {
        if (iface.family === "IPv4" && !iface.internal) {
          systemIP = iface.address;
          break;
        }
      }
    }

    res.json({ ip: systemIP });
  } catch (err) {
    console.error("System IP fetch error:", err);
    res.status(500).json({ ip: "Error retrieving system IP" });
  }
});

module.exports = router;
