const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema({
  name: String,
  username: { type: String, unique: true, sparse: true },
  email: { type: String, unique: true },
  password: String,
  specialization: String,
});

module.exports = mongoose.model("Doctor", DoctorSchema);
