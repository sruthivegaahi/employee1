const express = require("express");
const router = express.Router();
const Leaderboard = require("../models/Leaderboard");
const { protect, authorize } = require("../middleware/auth");

// Manager or HR can assign winners
router.post("/", protect, authorize("Manager", "HR"), async (req, res) => {
  try {
    const { month, winners } = req.body;
    if (!month || !Array.isArray(winners))
      return res.status(400).json({ message: "Invalid payload" });

    const doc = await Leaderboard.findOneAndUpdate(
      { month },
      { month, winners, createdBy: req.user._id },
      { upsert: true, new: true }
    );
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Everyone can view leaderboard
router.get("/:month", protect, async (req, res) => {
  try {
    const data = await Leaderboard.findOne({ month: req.params.month }).populate(
      "winners.user",
      "name email designation role"
    );
    res.json(data || { winners: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
