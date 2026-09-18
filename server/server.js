const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const historyRoutes = require("./routes/historyRoutes");
const aiRoutes = require("./routes/aiRoutes");
const profileRoutes = require("./routes/profileRoutes");
const creditsRoutes = require("./routes/creditsRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

/* =========================================
   MIDDLEWARE
========================================= */

app.use(helmet());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
/* =========================================
   RATE LIMIT
========================================= */

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

app.use("/api", limiter);

/* =========================================
   ROUTES
========================================= */

app.use("/api/auth", authRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/credits", creditsRoutes);
app.use("/api/payment", paymentRoutes);
/* =========================================
   HOME
========================================= */

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Nova AI API is running",
  });
});

/* =========================================
   HEALTH
========================================= */

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
  });
});

/* =========================================
   404
========================================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/* =========================================
   ERROR HANDLER
========================================= */

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

/* =========================================
   START SERVER
========================================= */

const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await connectDB();

    console.log("Starting Express server...");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Nova AI server running on port ${PORT}`
      );
      console.log(
        `API URL: http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "SERVER STARTUP FAILED:",
      error.message
    );

    process.exit(1);
  }
};

startServer();