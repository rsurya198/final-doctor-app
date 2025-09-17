const QueueState = require("../models/Queue");

// Helpers
async function getOrCreateQueue() {
  let doc = await QueueState.findOne();
  if (!doc) {
    doc = await QueueState.create({ currentPatient: null, upcoming: [], completed: [] });
  }
  return doc;
}

exports.addToQueue = async (req, res) => {
  try {
    const queue = await getOrCreateQueue();
    const entry = req.body;
    queue.upcoming.push(entry);
    await queue.save();
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to add to queue" });
  }
};

exports.getQueue = async (req, res) => {
  try {
    const queue = await getOrCreateQueue();
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to get queue" });
  }
};

exports.seedQueue = async (req, res) => {
  const d = new Date().toISOString().split('T')[0];
  const queue = await getOrCreateQueue();
  queue.currentPatient = { id: 'PX001', name: 'Demo Patient', age: 30, gender: 'Male', reason: 'General checkup', appointmentTime: d + ' 09:30', vitals: { temp: '98.6°F', pulse: 76, bp: '118/76' } };
  queue.upcoming = [
    { id: 'PX002', name: 'Jane', age: 26, gender: 'Female', reason: 'Cough', appointmentTime: d + ' 09:50', mode: 'online' },
    { id: 'PX003', name: 'Rahul', age: 40, gender: 'Male', reason: 'BP follow-up', appointmentTime: d + ' 10:10', mode: 'offline' }
  ];
  queue.completed = [];
  await queue.save();
  res.json({ queue });
};

exports.completeConsultation = async (req, res) => {
  try {
    const queue = await getOrCreateQueue();
    if (!queue.currentPatient) return res.status(400).json({ message: 'No current patient' });
    const payload = req.body || {};
    queue.completed.push({ patient: queue.currentPatient, ...payload, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    queue.currentPatient = queue.upcoming.shift() || null;
    await queue.save();
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to complete consultation" });
  }
};
