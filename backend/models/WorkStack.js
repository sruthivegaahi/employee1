const mongoose = require("mongoose");

const workStackSchema = new mongoose.Schema({
  attendance: { type: mongoose.Schema.Types.ObjectId, ref: "Attendance" },
  items: [String],
});

module.exports = mongoose.model("WorkStack", workStackSchema);
