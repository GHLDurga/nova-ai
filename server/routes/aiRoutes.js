const express = require("express");

const {
  chatWithAI,
  generateImage,
  generateCode,
  generateEmail,
  generateBlog,
  summarizeText,
} = require("../controllers/aiController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/chat", protect, chatWithAI);

router.post("/image", protect, generateImage);

router.post("/code", protect, generateCode);

router.post("/email", protect, generateEmail);

router.post("/blog", protect, generateBlog);

router.post(
  "/summarize",
  protect,
  summarizeText
);
module.exports = router;