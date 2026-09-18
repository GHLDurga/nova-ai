const express = require("express");

const {
  getHistory,
  getRecentHistory,
  getHistoryStats,
  getHistoryById,
  deleteHistory,
  deleteAllHistory,
} = require("../controllers/historyController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// IMPORTANT:
// Specific routes must come before /:id

router.get("/", getHistory);

router.get("/recent", getRecentHistory);

router.get("/stats", getHistoryStats);

router.get("/:id", getHistoryById);

router.delete("/:id", deleteHistory);

router.delete("/", deleteAllHistory);

module.exports = router;