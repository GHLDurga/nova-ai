const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    profilePicture: {
      type: String,
      default: "",
    },

    plan: {
      type: String,
      enum: ["free", "basic", "premium"],
      default: "free",
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    credits: {
      type: Number,
      default: 100,
      min: 0,
    },

    creditsUsed: {
      type: Number,
      default: 0,
    },

    notifications: {
      email: {
        type: Boolean,
        default: true,
      },

      product: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);