const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// ========================================
// REGISTER
// ========================================

const register = async (req, res) => {
  console.time("SIGNUP TOTAL");

  try {
    const { name, email, password } = req.body;

    // Validate fields
    if (!name || !email || !password) {
      console.timeEnd("SIGNUP TOTAL");

      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // Validate password length
    if (password.length < 6) {
      console.timeEnd("SIGNUP TOTAL");

      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    // Check existing user
    console.time("USER LOOKUP");

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    console.timeEnd("USER LOOKUP");

    if (existingUser) {
      console.timeEnd("SIGNUP TOTAL");

      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Hash password
    console.time("PASSWORD HASH");

    const hashedPassword = await bcrypt.hash(password, 12);

    console.timeEnd("PASSWORD HASH");

    // Create user
    console.time("USER CREATE");

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    console.timeEnd("USER CREATE");

    // Generate JWT
    const token = generateToken(user._id);

    console.timeEnd("SIGNUP TOTAL");

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        plan: user.plan,
        role: user.role,
      },
    });

  } catch (error) {
    console.timeEnd("SIGNUP TOTAL");

    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};


// ========================================
// LOGIN
// ========================================

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        plan: user.plan,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};


// ========================================
// GET CURRENT USER
// ========================================

const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,

      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        profilePicture: req.user.profilePicture,
        plan: req.user.plan,
        role: req.user.role,
      },
    });

  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to get user",
    });
  }
};


// ========================================
// EXPORTS
// ========================================

module.exports = {
  register,
  login,
  getMe,
};