const mongoose = require("mongoose");

const calendarSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  type: { type: String, enum: ["Holiday", "Event"], default: "Event" },
  description: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

module.exports = mongoose.model("Calendar", calendarSchema);
