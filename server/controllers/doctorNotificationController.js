import Notification from "../models/Notification.js";

// =====================================================
// Create Doctor Notification
// =====================================================

export const createDoctorNotification = async ({
  doctor,
  patient = null,
  title,
  message,
  type = "General",
  relatedId = null,
}) => {
  try {
    if (!doctor) {
      console.error(
        "Create doctor notification error: doctor ID is required"
      );

      return null;
    }

    const notification = await Notification.create({
      doctor,
      patient,
      title,
      message,
      type,
      relatedId,
    });

    return notification;
  } catch (error) {
    console.error(
      "Create doctor notification error:",
      error
    );

    return null;
  }
};

// =====================================================
// Get Logged-in Doctor Notifications
// =====================================================

export const getMyDoctorNotifications = async (
  req,
  res
) => {
  try {
    const doctorId = req.doctorId;

    if (!doctorId) {
      return res.status(401).json({
        success: false,
        message: "Doctor authentication required",
      });
    }

    const notifications =
      await Notification.find({
        doctor: doctorId,
      })
        .sort({
          createdAt: -1,
        })
        .limit(50);

    const unreadCount =
      await Notification.countDocuments({
        doctor: doctorId,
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
      "Get doctor notifications error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch doctor notifications",
      error: error.message,
    });
  }
};

// =====================================================
// Mark One Doctor Notification as Read
// =====================================================

export const markDoctorNotificationAsRead =
  async (req, res) => {
    try {
      const { id } = req.params;

      const doctorId = req.doctorId;

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          message:
            "Doctor authentication required",
        });
      }

      const notification =
        await Notification.findOneAndUpdate(
          {
            _id: id,
            doctor: doctorId,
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
        "Mark doctor notification as read error:",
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
// Mark All Doctor Notifications as Read
// =====================================================

export const markAllDoctorNotificationsAsRead =
  async (req, res) => {
    try {
      const doctorId = req.doctorId;

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          message:
            "Doctor authentication required",
        });
      }

      await Notification.updateMany(
        {
          doctor: doctorId,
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
        "Mark all doctor notifications as read error:",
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
// Clear All Doctor Notifications
// =====================================================

export const clearAllDoctorNotifications =
  async (req, res) => {
    try {
      const doctorId = req.doctorId;

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          message:
            "Doctor authentication required",
        });
      }

      const result =
        await Notification.deleteMany({
          doctor: doctorId,
        });

      return res.status(200).json({
        success: true,
        message: "All doctor notifications cleared",
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      console.error(
        "Clear doctor notifications error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to clear doctor notifications",
        error: error.message,
      });
    }
  };
