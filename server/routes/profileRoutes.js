const express = require("express");

const {
  getProfile,
  updateProfile,
  updateNotifications,
  changePassword,
} = require("../controllers/profileController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// =========================================
// PROTECT ALL PROFILE ROUTES
// =========================================

router.use(protect);


// =========================================
// PROFILE
// =========================================

router.get(
  "/",
  getProfile
);


router.put(
  "/",
  updateProfile
);


// =========================================
// NOTIFICATIONS
// =========================================

router.put(
  "/notifications",
  updateNotifications
);


// =========================================
// PASSWORD
// =========================================

router.put(
  "/password",
  changePassword
);


module.exports = router;