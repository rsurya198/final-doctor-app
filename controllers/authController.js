const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

// Doctor signup
exports.registerDoctor = async (req, res) => {
  try {
    const { name, email, username, password, specialization } = req.body;
    if (!name || !(email || username) || !password || !specialization) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const existing = await Doctor.findOne({ $or: [ { email }, { username } ] });
    if (existing) return res.status(409).json({ message: "Email/Username already registered" });
    const hashed = await bcrypt.hash(password, 10);
    const doctor = await Doctor.create({ name, email, username, password: hashed, specialization });
    res.status(201).json({ id: doctor._id, name: doctor.name, email: doctor.email, username: doctor.username, specialization: doctor.specialization });
  } catch (err) {
    res.status(500).json({ message: err.message || "Registration failed" });
  }
};

// Patient signup
exports.registerPatient = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Missing required fields" });
    const existing = await Patient.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });
    const hashed = await bcrypt.hash(password, 10);
    const patient = await Patient.create({ name, email, password: hashed });
    res.status(201).json({ id: patient._id, name: patient.name, email: patient.email });
  } catch (err) {
    res.status(500).json({ message: err.message || "Registration failed" });
  }
};

// Login (doctor or patient)
exports.login = async (req, res) => {
  try {
    // Support both frontend variants: {email,password,role} or {username,password}
    const { email, username, password, role = "doctor" } = req.body;
    if ((!(email) && !(username)) || !password) return res.status(400).json({ message: "Email/username and password required" });
    const Model = role === "patient" ? Patient : Doctor;
    const user = await Model.findOne({ $or: [ { email }, { username } ] });
    if (!user) return res.status(400).json({ message: "User not found" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });
    const jwtSecret = process.env.JWT_SECRET || "dev_secret_change_me";
    const token = jwt.sign({ id: user._id, role }, jwtSecret, { expiresIn: "1d" });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, username: user.username, role } });
  } catch (err) {
    res.status(500).json({ message: err.message || "Login failed" });
  }
};
