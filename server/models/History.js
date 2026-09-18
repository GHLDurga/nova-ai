const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tool: {
      type: String,
      required: true,
      enum: [
        "chat",
        "image",
        "code",
        "summarizer",
        "email",
        "blog",
      ],
    },

    input: {
      type: String,
      required: true,
    },

    output: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("History", historySchema);