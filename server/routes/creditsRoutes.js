const express = require("express");

const {
  getCredits,
  useCredits,
} = require("../controllers/creditsController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// All credit routes require login
router.use(protect);


// GET /api/credits
router.get("/", getCredits);


// POST /api/credits/use
router.post("/use", useCredits);


module.exports = router;