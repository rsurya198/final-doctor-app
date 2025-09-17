const Appointment = require("../models/Appointment");

exports.createAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.create(req.body);
    res.status(201).json({ appointment });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create appointment" });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const appts = await Appointment.find().populate("doctor patient");
    // Map to UI-friendly shape
    const appointments = appts.map(a => ({
      id: a._id,
      name: a.patient?.name || 'Patient',
      gender: a.patient?.gender || '-',
      age: a.patient?.age || null,
      reason: a.reason || 'Consultation',
      time: a.date ? new Date(a.date).toLocaleString() : '-',
    }));
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch appointments" });
  }
};
