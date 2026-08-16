import Notification from "../models/Notification.js";

// =====================================================
// Get My Notifications
// =====================================================

const getMyNotifications = async (req, res) => {
  try {
    const notifications =
      await Notification.find({
        patient: req.patientId,
      })
        .sort({
          createdAt: -1,
        })
        .limit(50);

    const unreadCount =
      await Notification.countDocuments({
        patient: req.patientId,
        isRead: false,
      });

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    console.error(
      "Get patient notifications error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
      error: error.message,
    });
  }
};

// =====================================================
// Mark One Notification as Read
// =====================================================

const markNotificationAsRead = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const notification =
      await Notification.findOneAndUpdate(
        {
          _id: id,
          patient: req.patientId,
        },
        {
          isRead: true,
        },
        {
          new: true,
        }
      );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message:
        "Notification marked as read",
      notification,
    });
  } catch (error) {
    console.error(
      "Mark notification as read error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update notification",
      error: error.message,
    });
  }
};

// =====================================================
// Mark All Notifications as Read
// =====================================================

const markAllNotificationsAsRead = async (
  req,
  res
) => {
  try {
    await Notification.updateMany(
      {
        patient: req.patientId,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    res.status(200).json({
      success: true,
      message:
        "All notifications marked as read",
    });
  } catch (error) {
    console.error(
      "Mark all notifications as read error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update notifications",
      error: error.message,
    });
  }
};

// =====================================================
// Clear All Patient Notifications
// =====================================================

const clearAllNotifications = async (
  req,
  res
) => {
  try {
    const result =
      await Notification.deleteMany({
        patient: req.patientId,
      });

    res.status(200).json({
      success: true,
      message:
        "All notifications cleared",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error(
      "Clear patient notifications error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to clear notifications",
      error: error.message,
    });
  }
};

// =====================================================
// Create Notification
// =====================================================
//
// This helper is used by other controllers such as:
// - Appointment
// - Billing
// - Medical Record
// - Prescription
//
// =====================================================

const createNotification = async ({
  patient,
  title,
  message,
  type = "General",
  relatedId = null,
}) => {
  try {
    const notification =
      await Notification.create({
        patient,
        title,
        message,
        type,
        relatedId,
      });

    return notification;
  } catch (error) {
    console.error(
      "Create notification error:",
      error
    );

    return null;
  }
};

// =====================================================
// Export Controllers
// =====================================================

export {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearAllNotifications,
  createNotification,
};