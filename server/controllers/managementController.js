import ManagementUser from "../models/ManagementUser.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";

// =====================================================
// Management Registration
// =====================================================

export const registerManagement = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
    } = req.body;

    // =================================================
    // Validate required fields
    // =================================================

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email and password are required",
      });
    }

    // =================================================
    // Password validation
    // =================================================

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 6 characters",
      });
    }

    // =================================================
    // Check existing management user
    // =================================================

    const existingUser =
      await ManagementUser.findOne({
        email: email.toLowerCase(),
      });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          "Management user with this email already exists",
      });
    }

    // =================================================
    // Hash password
    // =================================================

    const hashedPassword =
      await bcrypt.hash(password, 10);

    // =================================================
    // Create management user
    // =================================================

    const managementUser =
      await ManagementUser.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: role || "Staff",
        status: "Active",

        // Default notification preferences
        notificationPreferences: {
          appointments: true,
          patients: true,
          doctors: true,
          billing: true,
          medicalRecords: true,
        },
      });

    // =================================================
    // Remove password from response
    // =================================================

    const userResponse =
      managementUser.toObject();

    delete userResponse.password;

    return res.status(201).json({
      success: true,
      message:
        "Management account created successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error(
      "Management registration error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create management account",
      error: error.message,
    });
  }
};


// =====================================================
// Management Login
// =====================================================

export const loginManagement = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    // =================================================
    // Validate fields
    // =================================================

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required",
      });
    }

    // =================================================
    // Find management user
    // =================================================

    const managementUser =
      await ManagementUser.findOne({
        email: email.toLowerCase(),
      });

    if (!managementUser) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password",
      });
    }

    // =================================================
    // Check password
    // =================================================

    const isPasswordValid =
      await bcrypt.compare(
        password,
        managementUser.password
      );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password",
      });
    }

    // =================================================
    // Check account status
    // =================================================

    if (
      managementUser.status !== "Active"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Management account is inactive",
      });
    }

    // =================================================
    // Check JWT secret
    // =================================================

    if (!process.env.JWT_SECRET) {
      console.error(
        "JWT_SECRET is missing in .env"
      );

      return res.status(500).json({
        success: false,
        message:
          "Server authentication configuration error",
      });
    }

    // =================================================
    // Create management JWT
    // =================================================

    const token = jwt.sign(
      {
        managementUserId:
          managementUser._id,
        role: managementUser.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "Management login successful",
      token,

      user: {
        id: managementUser._id,
        name: managementUser.name,
        email: managementUser.email,
        role: managementUser.role,
        status: managementUser.status,
      },
    });
  } catch (error) {
    console.error(
      "Management login error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Management login failed",
      error: error.message,
    });
  }
};


// =====================================================
// Get Management Profile
// =====================================================

export const getManagementProfile = async (
  req,
  res
) => {
  try {
    const managementUserId =
      req.managementUserId;

    // =================================================
    // Authentication check
    // =================================================

    if (!managementUserId) {
      return res.status(401).json({
        success: false,
        message:
          "Management authentication required",
      });
    }

    // =================================================
    // Find management user
    // =================================================

    const managementUser =
      await ManagementUser.findById(
        managementUserId
      ).select("-password");

    if (!managementUser) {
      return res.status(404).json({
        success: false,
        message:
          "Management user not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: managementUser,
    });
  } catch (error) {
    console.error(
      "Get management profile error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch management profile",
      error: error.message,
    });
  }
};


// =====================================================
// Update Management Profile
// =====================================================

export const updateManagementProfile = async (
  req,
  res
) => {
  try {
    const managementUserId =
      req.managementUserId;

    // =================================================
    // Authentication check
    // =================================================

    if (!managementUserId) {
      return res.status(401).json({
        success: false,
        message:
          "Management authentication required",
      });
    }

    const {
      name,
      email,
    } = req.body;

    // =================================================
    // Validate fields
    // =================================================

    if (
      name === undefined &&
      email === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name or email is required",
      });
    }

    // =================================================
    // Validate name
    // =================================================

    if (
      name !== undefined &&
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name cannot be empty",
      });
    }

    // =================================================
    // Validate email
    // =================================================

    if (
      email !== undefined &&
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Email cannot be empty",
      });
    }

    const managementUser =
      await ManagementUser.findById(
        managementUserId
      );

    if (!managementUser) {
      return res.status(404).json({
        success: false,
        message:
          "Management user not found",
      });
    }

    // =================================================
    // Update name
    // =================================================

    if (name !== undefined) {
      managementUser.name =
        name.trim();
    }

    // =================================================
    // Update email
    // =================================================

    if (email !== undefined) {
      const normalizedEmail =
        email.trim().toLowerCase();

      // Check whether email is changing
      if (
        normalizedEmail !==
        managementUser.email
      ) {
        const existingUser =
          await ManagementUser.findOne({
            email: normalizedEmail,
            _id: {
              $ne: managementUserId,
            },
          });

        if (existingUser) {
          return res.status(400).json({
            success: false,
            message:
              "Another management account already uses this email",
          });
        }

        managementUser.email =
          normalizedEmail;
      }
    }

    // =================================================
    // Save
    // =================================================

    await managementUser.save();

    // =================================================
    // Remove password
    // =================================================

    const userResponse =
      managementUser.toObject();

    delete userResponse.password;

    return res.status(200).json({
      success: true,
      message:
        "Profile updated successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error(
      "Update management profile error:",
      error
    );

    // Handle duplicate email safely
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message:
          "Another management account already uses this email",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Failed to update management profile",
      error: error.message,
    });
  }
};


// =====================================================
// Change Management Password
// =====================================================

export const changeManagementPassword = async (
  req,
  res
) => {
  try {
    const managementUserId =
      req.managementUserId;

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    // =================================================
    // Authentication check
    // =================================================

    if (!managementUserId) {
      return res.status(401).json({
        success: false,
        message:
          "Management authentication required",
      });
    }

    // =================================================
    // Validate fields
    // =================================================

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Current password, new password and confirm password are required",
      });
    }

    // =================================================
    // New password validation
    // =================================================

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be at least 6 characters",
      });
    }

    // =================================================
    // Confirm password
    // =================================================

    if (
      newPassword !== confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message:
          "New password and confirm password do not match",
      });
    }

    // =================================================
    // Get management user
    // =================================================

    const managementUser =
      await ManagementUser.findById(
        managementUserId
      );

    if (!managementUser) {
      return res.status(404).json({
        success: false,
        message:
          "Management user not found",
      });
    }

    // =================================================
    // Verify current password
    // =================================================

    const isCurrentPasswordValid =
      await bcrypt.compare(
        currentPassword,
        managementUser.password
      );

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message:
          "Current password is incorrect",
      });
    }

    // =================================================
    // Prevent same password
    // =================================================

    const isSamePassword =
      await bcrypt.compare(
        newPassword,
        managementUser.password
      );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from current password",
      });
    }

    // =================================================
    // Hash new password
    // =================================================

    const hashedPassword =
      await bcrypt.hash(
        newPassword,
        10
      );

    // =================================================
    // Update password
    // =================================================

    managementUser.password =
      hashedPassword;

    await managementUser.save();

    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully",
    });
  } catch (error) {
    console.error(
      "Change management password error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to change password",
      error: error.message,
    });
  }
};


// =====================================================
// Get Notification Preferences
// =====================================================

export const getManagementNotificationPreferences =
  async (req, res) => {
    try {
      const managementUserId =
        req.managementUserId;

      if (!managementUserId) {
        return res.status(401).json({
          success: false,
          message:
            "Management authentication required",
        });
      }

      const managementUser =
        await ManagementUser.findById(
          managementUserId
        ).select(
          "notificationPreferences"
        );

      if (!managementUser) {
        return res.status(404).json({
          success: false,
          message:
            "Management user not found",
        });
      }

      return res.status(200).json({
        success: true,
        notificationPreferences:
          managementUser.notificationPreferences,
      });
    } catch (error) {
      console.error(
        "Get notification preferences error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch notification preferences",
        error: error.message,
      });
    }
  };


// =====================================================
// Update Notification Preferences
// =====================================================

export const updateManagementNotificationPreferences =
  async (req, res) => {
    try {
      const managementUserId =
        req.managementUserId;

      if (!managementUserId) {
        return res.status(401).json({
          success: false,
          message:
            "Management authentication required",
        });
      }

      const {
        appointments,
        patients,
        doctors,
        billing,
        medicalRecords,
      } = req.body;

      const managementUser =
        await ManagementUser.findById(
          managementUserId
        );

      if (!managementUser) {
        return res.status(404).json({
          success: false,
          message:
            "Management user not found",
        });
      }

      // =================================================
      // Make sure preferences exist
      // =================================================

      if (
        !managementUser.notificationPreferences
      ) {
        managementUser.notificationPreferences = {
          appointments: true,
          patients: true,
          doctors: true,
          billing: true,
          medicalRecords: true,
        };
      }

      // =================================================
      // Update supplied values only
      // =================================================

      if (
        typeof appointments ===
        "boolean"
      ) {
        managementUser
          .notificationPreferences
          .appointments =
          appointments;
      }

      if (
        typeof patients ===
        "boolean"
      ) {
        managementUser
          .notificationPreferences
          .patients =
          patients;
      }

      if (
        typeof doctors ===
        "boolean"
      ) {
        managementUser
          .notificationPreferences
          .doctors =
          doctors;
      }

      if (
        typeof billing ===
        "boolean"
      ) {
        managementUser
          .notificationPreferences
          .billing =
          billing;
      }

      if (
        typeof medicalRecords ===
        "boolean"
      ) {
        managementUser
          .notificationPreferences
          .medicalRecords =
          medicalRecords;
      }

      await managementUser.save();

      return res.status(200).json({
        success: true,
        message:
          "Notification preferences updated successfully",
        notificationPreferences:
          managementUser.notificationPreferences,
      });
    } catch (error) {
      console.error(
        "Update notification preferences error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to update notification preferences",
        error: error.message,
      });
    }
  };


// =====================================================
// Management Dashboard Statistics
// =====================================================

export const getDashboardStats = async (
  req,
  res
) => {
  try {
    // =================================================
    // Total Patients
    // =================================================

    const totalPatients =
      await Patient.countDocuments();

    // =================================================
    // Total Active Doctors
    // =================================================

    const totalDoctors =
      await Doctor.countDocuments({
        status: "Active",
      });

    // =================================================
    // Today's Date Range
    // =================================================

    const today = new Date();

    const startOfDay =
      new Date(today);

    startOfDay.setHours(
      0,
      0,
      0,
      0
    );

    const endOfDay =
      new Date(today);

    endOfDay.setHours(
      23,
      59,
      59,
      999
    );

    // =================================================
    // Today's Appointments
    // =================================================

    const todaysAppointments =
      await Appointment.countDocuments({
        date: {
          $gte: startOfDay,
          $lte: endOfDay,
        },

        status: {
          $ne: "Cancelled",
        },
      });

    // =================================================
    // Pending Appointments
    // =================================================

    const pendingAppointments =
      await Appointment.countDocuments({
        status: "Pending",
      });

    // =================================================
    // Response
    // =================================================

    return res.status(200).json({
      success: true,

      stats: {
        totalPatients,
        totalDoctors,
        todaysAppointments,
        pendingAppointments,
      },
    });
  } catch (error) {
    console.error(
      "Dashboard statistics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};