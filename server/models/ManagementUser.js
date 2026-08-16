import mongoose from "mongoose";

const managementUserSchema = new mongoose.Schema(
  {
    // ==========================================
    // Basic Information
    // ==========================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    // ==========================================
    // Role
    // ==========================================

    role: {
      type: String,
      enum: ["Admin", "Staff"],
      default: "Staff",
    },

    // ==========================================
    // Account Status
    // ==========================================

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    // ==========================================
    // Notification Preferences
    // ==========================================

    notificationPreferences: {
      appointments: {
        type: Boolean,
        default: true,
      },

      patients: {
        type: Boolean,
        default: true,
      },

      doctors: {
        type: Boolean,
        default: true,
      },

      billing: {
        type: Boolean,
        default: true,
      },

      medicalRecords: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

const ManagementUser = mongoose.model(
  "ManagementUser",
  managementUserSchema
);

export default ManagementUser;