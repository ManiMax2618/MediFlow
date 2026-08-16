import Notification from "../models/Notification.js";
import ManagementUser from "../models/ManagementUser.js";

// =====================================================
// Create Management Notification
// =====================================================
//
// Notification preference mapping:
//
// Appointment / Status
//     -> appointments
//
// Patient Registration
//     -> patients
//
// Doctor
//     -> doctors
//
// Billing / Payment
//     -> billing
//
// Medical Record
//     -> medicalRecords
//
// =====================================================

export const createManagementNotification = async ({
  title,
  message,
  type = "General",
  relatedId = null,
}) => {
  try {
    // =====================================================
    // Get active management users
    // =====================================================

    const managementUsers =
      await ManagementUser.find({
        status: "Active",
      }).select(
        "_id notificationPreferences"
      );

    if (!managementUsers.length) {
      console.log(
        "No active management users found"
      );

      return [];
    }

    // =====================================================
    // Determine preference key
    // =====================================================

    let preferenceKey = null;

    switch (type) {
      case "Appointment":
      case "Status":
        preferenceKey = "appointments";
        break;

      case "Patient Registration":
      case "Patient":
        preferenceKey = "patients";
        break;

      case "Doctor":
        preferenceKey = "doctors";
        break;

      case "Billing":
      case "Payment":
        preferenceKey = "billing";
        break;

      case "Medical Record":
        preferenceKey = "medicalRecords";
        break;

      default:
        preferenceKey = null;
        break;
    }

    // =====================================================
    // Filter users according to notification preferences
    // =====================================================

    const eligibleUsers =
      managementUsers.filter((user) => {
        // General notifications are allowed
        if (!preferenceKey) {
          return true;
        }

        const preferences =
          user.notificationPreferences || {};

        // If preference doesn't exist,
        // allow notification by default.
        if (
          typeof preferences[preferenceKey] !==
          "boolean"
        ) {
          return true;
        }

        return (
          preferences[preferenceKey] === true
        );
      });

    // =====================================================
    // No eligible users
    // =====================================================

    if (!eligibleUsers.length) {
      console.log(
        `Management notification skipped: ${type} notifications are disabled`
      );

      return [];
    }

    // =====================================================
    // Create notifications
    // =====================================================

    const notifications =
      await Notification.insertMany(
        eligibleUsers.map((user) => ({
          managementUser: user._id,
          title,
          message,
          type,
          relatedId,
          isRead: false,
        }))
      );

    console.log(
      `Management notification created: ${type}`
    );

    return notifications;
  } catch (error) {
    console.error(
      "Create management notification error:",
      error
    );

    return [];
  }
};


// =====================================================
// Get My Management Notifications
// =====================================================

export const getMyManagementNotifications =
  async (req, res) => {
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
      // Fetch notifications
      // =================================================

      const notifications =
        await Notification.find({
          managementUser: managementUserId,
        })
          .sort({
            createdAt: -1,
          })
          .lean();

      // =================================================
      // Calculate unread count
      // =================================================

      const unreadCount =
        notifications.filter(
          (notification) =>
            !notification.isRead
        ).length;

      // =================================================
      // Response
      // =================================================

      return res.status(200).json({
        success: true,
        count: notifications.length,
        unreadCount,
        notifications,
      });
    } catch (error) {
      console.error(
        "Get management notifications error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch management notifications",
        error: error.message,
      });
    }
  };


// =====================================================
// Mark Management Notification As Read
// =====================================================

export const markManagementNotificationAsRead =
  async (req, res) => {
    try {
      const managementUserId =
        req.managementUserId;

      const { notificationId } =
        req.params;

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
      // Find notification belonging to this user
      // =================================================

      const notification =
        await Notification.findOne({
          _id: notificationId,
          managementUser:
            managementUserId,
        });

      if (!notification) {
        return res.status(404).json({
          success: false,
          message:
            "Management notification not found",
        });
      }

      // =================================================
      // Mark as read
      // =================================================

      notification.isRead = true;

      await notification.save();

      return res.status(200).json({
        success: true,
        message:
          "Notification marked as read",
        notification,
      });
    } catch (error) {
      console.error(
        "Mark management notification as read error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to mark notification as read",
        error: error.message,
      });
    }
  };


// =====================================================
// Mark All Management Notifications As Read
// =====================================================

export const markAllManagementNotificationsAsRead =
  async (req, res) => {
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
      // Mark all user's notifications as read
      // =================================================

      const result =
        await Notification.updateMany(
          {
            managementUser:
              managementUserId,
            isRead: false,
          },
          {
            $set: {
              isRead: true,
            },
          }
        );

      return res.status(200).json({
        success: true,
        message:
          "All notifications marked as read",
        modifiedCount:
          result.modifiedCount,
      });
    } catch (error) {
      console.error(
        "Mark all management notifications as read error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to mark all notifications as read",
        error: error.message,
      });
    }
  };

// =====================================================
// Clear All Management Notifications
// =====================================================

export const clearAllManagementNotifications =
  async (req, res) => {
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
      // Delete all notifications belonging to
      // the currently logged-in management user
      // =================================================

      const result =
        await Notification.deleteMany({
          managementUser:
            managementUserId,
        });

      return res.status(200).json({
        success: true,
        message:
          "All notifications cleared successfully",
        deletedCount:
          result.deletedCount,
      });
    } catch (error) {
      console.error(
        "Clear management notifications error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to clear management notifications",
        error: error.message,
      });
    }
  };