const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: String, // ✅ add this
  email: { type: String, unique: true }, // ✅ prevent duplicates
  password: String,
  role: { type: String, default: "user" } // ✅ default role
});

module.exports = mongoose.model("User", UserSchema);