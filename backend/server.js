
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import authRoutes from "./routes/authRoutes.js";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// Middleware
app.use(cors());

// Allow Base64 profile photo uploads
app.use(express.json({ limit: "5mb" }));

// Connect MongoDB
connectDB();

// Authentication Routes
app.use("/api/auth", authRoutes);

// Employee API Routes
app.use("/api/employees", employeeRoutes);

// Test API Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Management System API is running!",
  });
});

// Handle Invalid JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON data.",
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request too large. Please use an image smaller than 2MB.",
    });
  }

  next(err);
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
