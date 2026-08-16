import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // ==========================================
    // Patient
    // ==========================================

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      default: null,
    },

    // ==========================================
    // Doctor
    // ==========================================

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },

    // ==========================================
    // Management User
    // ==========================================

    managementUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementUser",
      default: null,
    },

    // ==========================================
    // Notification Information
    // ==========================================

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    // ==========================================
    // Notification Type
    // ==========================================

    type: {
      type: String,
      enum: [
        "Appointment",
        "Patient Registration",
        "Doctor",
        "Billing",
        "Payment",
        "Medical Record",
        "Prescription",
        "Status",
        "General",
      ],
      default: "General",
    },

    // ==========================================
    // Read / Unread
    // ==========================================

    isRead: {
      type: Boolean,
      default: false,
    },

    // ==========================================
    // Optional Related Resource
    // ==========================================

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// Patient Notification Indexes
// =====================================================

notificationSchema.index({
  patient: 1,
  createdAt: -1,
});

notificationSchema.index({
  patient: 1,
  isRead: 1,
});

// =====================================================
// Doctor Notification Indexes
// =====================================================

notificationSchema.index({
  doctor: 1,
  createdAt: -1,
});

notificationSchema.index({
  doctor: 1,
  isRead: 1,
});

// =====================================================
// Management Notification Indexes
// =====================================================

notificationSchema.index({
  managementUser: 1,
  createdAt: -1,
});

notificationSchema.index({
  managementUser: 1,
  isRead: 1,
});

// =====================================================
// Notification Model
// =====================================================

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;