require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
fs.mkdirSync(path.join(__dirname, "uploads"), { recursive: true });
const app = express();
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(cors({ origin: (origin, callback) => { const allowed = [process.env.CLIENT_URL, "http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"].filter(Boolean); if (!origin || allowed.includes(origin)) return callback(null, true); return callback(new Error("Origin not allowed by CORS")); } }));
app.use(express.json());
app.get("/", (req, res) => res.json({ message: "WorkSync API is running" }));

app.use("/api", require("./routes/auth"));
app.use("/api", require("./routes/projects"));
app.use("/api", require("./routes/proposals"));
// Delivery endpoints share the /api/projects prefix.
app.use("/api", require("./routes/delivery"));
app.use("/api", require("./routes/tasks"));
app.use("/api", require("./routes/milestones"));
app.use("/api", require("./routes/changes"));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "This record already exists." });
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ message: err.message });
  res.status(500).json({ message: "Server error", error: err.message });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`WorkSync API running on http://localhost:${PORT}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
