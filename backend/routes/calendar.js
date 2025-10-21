const express = require("express");
const router = express.Router();
const Calendar = require("../models/Calendar");
const { protect, authorize } = require("../middleware/auth");

// HR creates event/holiday
router.post("/", protect, authorize("HR"), async (req, res) => {
  try {
    const { title, date, type, description } = req.body;
    const event = await Calendar.create({
      title,
      date,
      type,
      description,
      createdBy: req.user._id,
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Everyone can view calendar
router.get("/", protect, async (req, res) => {
  try {
    const events = await Calendar.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// HR deletes event
router.delete("/:id", protect, authorize("HR"), async (req, res) => {
  try {
    await Calendar.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
