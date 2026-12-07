require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.log("Missing MONGO_URI or JWT_SECRET. Check your .env file.");
  process.exit(1);
}

const app = express();

// Allow the React app to call this API from the browser
app.use(cors({ origin: process.env.CLIENT_URL || true }));
// Read JSON bodies into req.body
app.use(express.json());

app.get("/", (req, res) => {
  res.send("HireTrack API is running");
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));

// Any other URL
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.log("Database connection failed:", err.message);
  });
