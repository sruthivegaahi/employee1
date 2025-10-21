const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: String,
  loginTime: Date,
  logoutTime: Date,
  loginIP: String,
  logoutIP: String,
  loginGeo: { lat: Number, lng: Number },
  logoutGeo: { lat: Number, lng: Number },
  status: { type: String, enum: ["Present", "Late", "Early", "Absent"], default: "Present" },
});
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
