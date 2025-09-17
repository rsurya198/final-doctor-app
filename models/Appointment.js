const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: false },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: false },
  // UI-captured fields for quick listing
  name: { type: String },
  age: { type: Number },
  gender: { type: String },
  reason: { type: String },
  time: { type: String },
  date: { type: Date },
  status: { type: String, default: "pending" },
}, { timestamps: true });

module.exports = mongoose.model("Appointment", AppointmentSchema);
