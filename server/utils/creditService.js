const User = require("../models/User");

// Credit cost for each AI tool
const CREDIT_COSTS = {
  chat: 1,
  summarizer: 1,
  email: 1,
  blog: 2,
  code: 2,
  image: 5,
};


// Get the credit cost for a tool
const getToolCost = (tool) => {
  const cost = CREDIT_COSTS[tool];

  if (!cost) {
    throw new Error(`Invalid AI tool: ${tool}`);
  }

  return cost;
};


// Check whether user has enough credits
const checkCredits = async (userId, tool) => {
  const cost = getToolCost(tool);

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  // Support old users
  if (user.credits == null) {
    user.credits = 100;
  }

  if (user.credits < cost) {
    return {
      allowed: false,
      cost,
      remaining: user.credits,
      message: "Insufficient credits",
    };
  }

  return {
    allowed: true,
    cost,
    remaining: user.credits,
  };
};


// Deduct credits for a specific AI tool
const useCreditsForTool = async (userId, tool) => {
  const cost = getToolCost(tool);

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  // Support old users
  if (user.credits == null) {
    user.credits = 100;
  }

  if (user.creditsUsed == null) {
    user.creditsUsed = 0;
  }

  if (user.credits < cost) {
    return {
      success: false,
      cost,
      remaining: user.credits,
      message: "Insufficient credits",
    };
  }

  user.credits -= cost;
  user.creditsUsed += cost;

  await user.save();

  return {
    success: true,
    cost,
    remaining: user.credits,
    used: user.creditsUsed,
  };
};


// GET /api/credits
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

    // Support old users
    const remaining = Number(user.credits ?? 100);
    const used = Number(user.creditsUsed ?? 0);
    const total = remaining + used;

    res.status(200).json({
      success: true,
      credits: {
        remaining,
        used,
        total,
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


// POST /api/credits/use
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

    // Support old users
    if (user.credits == null) {
      user.credits = 100;
    }

    if (user.creditsUsed == null) {
      user.creditsUsed = 0;
    }

    if (user.credits < amount) {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits",
        credits: user.credits,
      });
    }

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
  CREDIT_COSTS,
  getToolCost,
  checkCredits,
  useCreditsForTool,
  getCredits,
  useCredits,
};