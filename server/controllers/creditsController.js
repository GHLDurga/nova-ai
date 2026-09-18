const User = require("../models/User");

// ===============================
// GET CURRENT CREDITS
// ===============================
const getCredits = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "name plan credits creditsUsed"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const totalCredits = user.credits + user.creditsUsed;

    res.status(200).json({
      success: true,
      credits: {
        remaining: user.credits,
        used: user.creditsUsed,
        total: totalCredits,
        plan: user.plan,
      },
    });
  } catch (error) {
    console.error("Get credits error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get credits",
    });
  }
};


// ===============================
// USE CREDITS
// ===============================
const useCredits = async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid credit amount",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check available credits
    if (user.credits < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient credits",
        credits: user.credits,
      });
    }

    // Deduct credits
    user.credits -= amount;
    user.creditsUsed += amount;

    await user.save();

    res.status(200).json({
      success: true,
      message: `${amount} credit(s) used successfully`,
      credits: {
        remaining: user.credits,
        used: user.creditsUsed,
      },
    });
  } catch (error) {
    console.error("Use credits error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to use credits",
    });
  }
};


module.exports = {
  getCredits,
  useCredits,
};