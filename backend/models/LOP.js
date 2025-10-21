const mongoose = require("mongoose");

const lopSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  lateCount: { type: Number, default: 0 },
  lopCount: { type: Number, default: 0 },
});

module.exports = mongoose.model("LOP", lopSchema);
