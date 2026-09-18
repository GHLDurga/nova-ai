const bcrypt = require("bcryptjs");
const User = require("../models/User");


// =========================================
// GET PROFILE
// =========================================

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.error(
      "Get Profile Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};


// =========================================
// UPDATE PROFILE
// =========================================

const updateProfile = async (req, res) => {
  try {
    const {
      name,
      profilePicture,
    } = req.body;


    // -----------------------------
    // Validate name
    // -----------------------------

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }


    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message:
          "Name must be at least 2 characters",
      });
    }


    if (name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message:
          "Name cannot exceed 50 characters",
      });
    }


    // -----------------------------
    // Find user
    // -----------------------------

    const user = await User.findById(
      req.user._id
    );


    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }


    // -----------------------------
    // Update allowed fields
    // -----------------------------

    user.name = name.trim();


    if (
      profilePicture !== undefined
    ) {
      user.profilePicture =
        profilePicture;
    }


    await user.save();


    // -----------------------------
    // Return user without password
    // -----------------------------

    const updatedUser =
      await User.findById(
        user._id
      ).select("-password");


    return res.status(200).json({
      success: true,
      message:
        "Profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error(
      "Update Profile Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};


// =========================================
// UPDATE NOTIFICATIONS
// =========================================

const updateNotifications = async (
  req,
  res
) => {
  try {

    const {
      email,
      product,
    } = req.body;


    const user = await User.findById(
      req.user._id
    );


    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }


    if (
      email !== undefined
    ) {
      user.notifications.email =
        Boolean(email);
    }


    if (
      product !== undefined
    ) {
      user.notifications.product =
        Boolean(product);
    }


    await user.save();


    const updatedUser =
      await User.findById(
        user._id
      ).select("-password");


    return res.status(200).json({
      success: true,
      message:
        "Notification settings updated",
      user: updatedUser,
    });

  } catch (error) {
    console.error(
      "Update Notifications Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update notification settings",
    });
  }
};


// =========================================
// CHANGE PASSWORD
// =========================================

const changePassword = async (
  req,
  res
) => {
  try {

    const {
      currentPassword,
      newPassword,
    } = req.body;


    // -----------------------------
    // Validate input
    // -----------------------------

    if (
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Current password and new password are required",
      });
    }


    if (
      newPassword.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be at least 6 characters",
      });
    }


    // -----------------------------
    // Get password
    // -----------------------------

    const user =
      await User.findById(
        req.user._id
      );


    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }


    // -----------------------------
    // Check current password
    // -----------------------------

    const passwordMatch =
      await bcrypt.compare(
        currentPassword,
        user.password
      );


    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        message:
          "Current password is incorrect",
      });
    }


    // -----------------------------
    // Prevent same password
    // -----------------------------

    const samePassword =
      await bcrypt.compare(
        newPassword,
        user.password
      );


    if (samePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from current password",
      });
    }


    // -----------------------------
    // Hash new password
    // -----------------------------

    const salt =
      await bcrypt.genSalt(10);


    user.password =
      await bcrypt.hash(
        newPassword,
        salt
      );


    await user.save();


    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully",
    });

  } catch (error) {
    console.error(
      "Change Password Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to change password",
    });
  }
};


module.exports = {
  getProfile,
  updateProfile,
  updateNotifications,
  changePassword,
};