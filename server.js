const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// ================== MongoDB Connection ==================
mongoose.connect("mongodb://127.0.0.1:27017/complaintsDB")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

// ================== Models ==================
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ["student", "admin"], 
    default: "student" 
  }
});

const User = mongoose.model("User", UserSchema);

const ComplaintSchema = new mongoose.Schema({
  student: { type: String, required: true },
  category: { type: String, required: true },
  issue: { type: String, required: true },
  status: { type: String, default: "Pending" }
});

const Complaint = mongoose.model("Complaint", ComplaintSchema);

// ================== Middleware ==================
function authMiddleware(role) {
  return (req, res, next) => {
    const token = req.headers["authorization"];

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    try {
      const decoded = jwt.verify(token, "secretkey");

      if (role && decoded.role !== role) {
        return res.status(403).json({ error: "Access denied" });
      }

      req.user = decoded;
      next();
    } catch (err) {
      console.error("JWT Error:", err.message);
      res.status(401).json({ error: "Invalid token" });
    }
  };
}

// ================== Routes ==================

// ✅ Register
app.post("/api/auth/register", async (req, res) => {
  try {
    console.log("Incoming data:", req.body);

    let { name, email, password, role } = req.body;

    // Normalize role to lowercase
    role = role ? role.toLowerCase() : "student";

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check valid role
    if (!["student", "admin"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    // Check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashed,
      role
    });

    await user.save();

    res.status(201).json({ message: "✅ User registered successfully" });

  } catch (err) {
    console.error("🔥 Registration error:", err);

    // Handle duplicate key error explicitly
    if (err.code === 11000) {
      return res.status(400).json({ error: "Email already exists" });
    }

    res.status(500).json({ error: err.message });
  }
});

// ✅ Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "secretkey",
      { expiresIn: "1h" }
    );

    res.json({ token, role: user.role });

  } catch (err) {
    console.error("🔥 Login error:", err);
    res.status(500).json({ error: "Server error during login" });
  }
});

// ✅ Submit Complaint (Student)
app.post("/api/complaints", authMiddleware("student"), async (req, res) => {
  try {
    const { student, category, issue } = req.body;

    if (!student || !category || !issue) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const complaint = new Complaint({ student, category, issue });
    await complaint.save();

    res.json({ message: "✅ Complaint submitted", complaint });

  } catch (err) {
    console.error("🔥 Complaint error:", err);
    res.status(500).json({ error: "Server error while submitting complaint" });
  }
});

// ✅ Get Student Complaints
app.get("/api/complaints/student", authMiddleware("student"), async (req, res) => {
  try {
    const studentEmail = req.query.student;

    const complaints = await Complaint.find({ student: studentEmail });

    res.json(complaints);

  } catch (err) {
    console.error("🔥 Fetch student complaints error:", err);
    res.status(500).json({ error: "Server error while fetching complaints" });
  }
});

// ✅ Get All Complaints (Admin)
app.get("/api/complaints", authMiddleware("admin"), async (req, res) => {
  try {
    const complaints = await Complaint.find();
    res.json(complaints);

  } catch (err) {
    console.error("🔥 Fetch all complaints error:", err);
    res.status(500).json({ error: "Server error while fetching complaints" });
  }
});

// ✅ Resolve Complaint
app.put("/api/complaints/:id", authMiddleware("admin"), async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: "Resolved" },
      { new: true }
    );

    res.json(complaint);

  } catch (err) {
    console.error("🔥 Resolve error:", err);
    res.status(500).json({ error: "Server error while resolving complaint" });
  }
});

// ✅ Delete Complaint
app.delete("/api/complaints/:id", authMiddleware("admin"), async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Complaint deleted" });

  } catch (err) {
    console.error("🔥 Delete error:", err);
    res.status(500).json({ error: "Server error while deleting complaint" });
  }
});

// ================== Server ==================
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});