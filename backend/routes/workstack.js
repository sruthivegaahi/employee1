const express = require("express");
const router = express.Router();
const moment = require("moment-timezone");
const WorkStack = require("../models/WorkStack");
const Attendance = require("../models/Attendance");
const { protect } = require("../middleware/auth");

/**
 * 🧠 Add or Update Today's Work (Employee)
 * Creates or updates one record per user per day
 */
router.post("/save", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "No work items provided" });

    const today = moment().tz("Asia/Kolkata").format("YYYY-MM-DD");

    // ✅ Find today's attendance
    const attendance = await Attendance.findOne({ user: userId, date: today });
    if (!attendance)
      return res.status(400).json({ message: "You must log in first to add work" });

    // ✅ Check if work exists
    let work = await WorkStack.findOne({ attendance: attendance._id });

    if (work) {
      // 🔁 Update existing
      work.items = items;
      await work.save();
      return res.json({ message: "Work updated successfully", work });
    } else {
      // 🆕 Create new
      work = await WorkStack.create({
        attendance: attendance._id,
        items,
      });
      return res.json({ message: "Work added successfully", work });
    }
  } catch (err) {
    console.error("Error saving work:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * 📘 Get all work stacks (for HR / Manager / Management)
 * Includes employee name, email, designation, and date
 */
router.get("/all", protect, async (req, res) => {
  try {
    const stacks = await WorkStack.find()
      .populate({
        path: "attendance",
        populate: { path: "user", select: "name email designation" },
      })
      .sort({ createdAt: -1 });

    const formatted = stacks.map((s) => ({
      _id: s._id,
      date: s.attendance?.date || "N/A",
      attendance: s.attendance || null,
      user: s.attendance?.user || {},
      items: s.items || [],
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error loading workstack:", err.message);
    res.status(500).json({ message: err.message });
  }
});

/**
 * 👤 Get logged-in employee’s work stacks
 */
router.get("/me", protect, async (req, res) => {
  try {
    const records = await WorkStack.find()
      .populate({
        path: "attendance",
        match: { user: req.user._id },
        select: "date",
      })
      .sort({ createdAt: -1 });

    const filtered = records
      .filter((r) => r.attendance)
      .map((r) => ({
        _id: r._id,
        date: r.attendance.date,
        items: r.items,
      }));

    res.json(filtered);
  } catch (err) {
    console.error("Error loading user workstack:", err.message);
    res.status(500).json({ message: err.message });
  }
});
/**
 * ✏️ Update today's work tasks
 */
router.put("/update", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { items, date } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "No tasks provided" });

    const attendance = await Attendance.findOne({ user: userId, date });
    if (!attendance)
      return res.status(404).json({ message: "Attendance not found for given date" });

    const work = await WorkStack.findOne({ attendance: attendance._id });
    if (!work)
      return res.status(404).json({ message: "Work record not found for this day" });

    work.items = items;
    await work.save();

    res.json({ message: "Tasks updated successfully", work });
  } catch (err) {
    console.error("Error updating work:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
