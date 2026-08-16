import express from "express";

import managementAuth from "../middleware/managementAuth.js";

import {
  getMyManagementNotifications,
  markManagementNotificationAsRead,
  markAllManagementNotificationsAsRead,
  clearAllManagementNotifications,
} from "../controllers/managementNotificationController.js";

const router = express.Router();

// =====================================================
// Management Notifications
// =====================================================

// Get logged-in management user's notifications
router.get(
  "/",
  managementAuth,
  getMyManagementNotifications
);

// Mark one notification as read
router.put(
  "/:id/read",
  managementAuth,
  markManagementNotificationAsRead
);

// Mark all notifications as read
router.put(
  "/read-all",
  managementAuth,
  markAllManagementNotificationsAsRead
);

// Clear all notifications for logged-in management user
router.delete(
  "/",
  managementAuth,
  clearAllManagementNotifications
);

export default router;