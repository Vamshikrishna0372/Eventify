const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

// Load env vars
dotenv.config();

// ✅ Import Routes
// Since auth.js exports { router, protect }, we require the whole file
const authData = require("./routes/auth"); 
const eventRoutes = require("./routes/events");
const rsvpRoutes = require("./routes/rsvp");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// ✅ Mount Routes
// KEY FIX: Use authData.router instead of authData
app.use("/api/auth", authData.router); 
app.use("/api/events", eventRoutes);
app.use("/api/rsvps", rsvpRoutes);

// Connect to DB and Start Server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.log("❌ DB Connection Error:", err));