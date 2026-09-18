const History = require("../models/History");

// Get all history
const getHistory = async (req, res) => {
  try {
    const history = await History.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get History Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history",
    });
  }
};

// Get recent history
const getRecentHistory = async (req, res) => {
  try {
    const history = await History.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Get Recent History Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch recent history",
    });
  }
};

// Get history statistics
const getHistoryStats = async (req, res) => {
  try {
    const history = await History.find({
      user: req.user._id,
    }).select("tool input output");

    const aiGenerations = history.length;

    const historyItems = history.length;

    const imagesCreated = history.filter(
      (item) => item.tool === "image"
    ).length;

    const wordsGenerated = history.reduce((total, item) => {
      const words = item.output
        ? item.output.trim().split(/\s+/).filter(Boolean).length
        : 0;

      return total + words;
    }, 0);

    res.status(200).json({
      success: true,
      stats: {
        aiGenerations,
        wordsGenerated,
        imagesCreated,
        historyItems,
      },
    });
  } catch (error) {
    console.error("Get History Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history statistics",
    });
  }
};

// Get one history item
const getHistoryById = async (req, res) => {
  try {
    const history = await History.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "History item not found",
      });
    }

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Get History Item Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history item",
    });
  }
};

// Delete one history item
const deleteHistory = async (req, res) => {
  try {
    const history = await History.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "History item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "History item deleted",
    });
  } catch (error) {
    console.error("Delete History Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete history item",
    });
  }
};

// Delete all history
const deleteAllHistory = async (req, res) => {
  try {
    const result = await History.deleteMany({
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: "All history deleted",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Delete All History Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete history",
    });
  }
};
module.exports = {
  getHistory,
  getRecentHistory,
  getHistoryStats,
  getHistoryById,
  deleteHistory,
  deleteAllHistory,
};