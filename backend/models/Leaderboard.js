const mongoose = require("mongoose");

const winnerSchema = new mongoose.Schema({
  position: { type: Number, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  imageUrl: String,
});

const leaderboardSchema = new mongoose.Schema({
  month: { type: String, required: true }, // YYYY-MM
  winners: [winnerSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

leaderboardSchema.index({ month: 1 }, { unique: true });

module.exports = mongoose.model("Leaderboard", leaderboardSchema);
