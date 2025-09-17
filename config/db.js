const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pharmacy_portal";
  if (!process.env.MONGO_URI) {
    console.warn("⚠️  MONGO_URI not set. Falling back to local mongodb://127.0.0.1:27017/pharmacy_portal");
  }
  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ DB error:", err.message);
    console.error("   Make sure MongoDB is running and MONGO_URI is correct.");
  }
};

module.exports = connectDB;
