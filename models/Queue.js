const mongoose = require("mongoose");

const QueueStateSchema = new mongoose.Schema({
  // Single document holds the live queue state for simplicity
  currentPatient: { type: Object, default: null },
  upcoming: { type: [Object], default: [] },
  completed: { type: [Object], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("QueueState", QueueStateSchema);
