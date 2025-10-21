const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect, authorize } = require("../middleware/auth");

// Get all users (Manager: only employees, HR/Management: all)
router.get("/", protect, authorize("Manager", "HR", "Management"), async (req, res) => {
  try {
    let users;
    if (req.user.role === "Manager") {
      users = await User.find({ role: "Employee" }).select("-password");
    } else {
      users = await User.find().select("-password");
    }
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
