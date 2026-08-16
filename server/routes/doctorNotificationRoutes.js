import express from "express";

import doctorAuthMiddleware from "../middleware/doctorAuthMiddleware.js";

import {
  getMyDoctorNotifications,
  markDoctorNotificationAsRead,
  markAllDoctorNotificationsAsRead,
  clearAllDoctorNotifications,
} from "../controllers/doctorNotificationController.js";

const router = express.Router();

// =====================================================
// Doctor Notifications
// =====================================================

// Get logged-in doctor's notifications
router.get(
  "/",
  doctorAuthMiddleware,
  getMyDoctorNotifications
);

// Clear all notifications for logged-in doctor
router.delete(
  "/",
  doctorAuthMiddleware,
  clearAllDoctorNotifications
);

// Mark one notification as read
router.put(
  "/:id/read",
  doctorAuthMiddleware,
  markDoctorNotificationAsRead
);

// Mark all notifications as read
router.put(
  "/read-all",
  doctorAuthMiddleware,
  markAllDoctorNotificationsAsRead
);

export default router;
