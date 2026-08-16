import express from "express";

// =====================================================
// Management Controller
// =====================================================

import {
  registerManagement,
  loginManagement,
  getDashboardStats,
  getManagementProfile,
  updateManagementProfile,
  changeManagementPassword,
  getManagementNotificationPreferences,
  updateManagementNotificationPreferences,
} from "../controllers/managementController.js";

// =====================================================
// Management Notification Controller
// =====================================================

import {
  getMyManagementNotifications,
  markManagementNotificationAsRead,
  markAllManagementNotificationsAsRead,
} from "../controllers/managementNotificationController.js";

// =====================================================
// Management Authentication
// =====================================================

import managementAuth from "../middleware/managementAuth.js";

const router = express.Router();

// =====================================================
// Management Authentication
// =====================================================

// Management Registration
router.post(
  "/register",
  registerManagement
);

// Management Login
router.post(
  "/login",
  loginManagement
);

// =====================================================
// Management Dashboard
// =====================================================

// Get dashboard statistics
router.get(
  "/dashboard-stats",
  managementAuth,
  getDashboardStats
);

// =====================================================
// Management Profile
// =====================================================

// Get logged-in management profile
router.get(
  "/profile",
  managementAuth,
  getManagementProfile
);

// Update logged-in management profile
router.put(
  "/profile",
  managementAuth,
  updateManagementProfile
);

// =====================================================
// Management Password
// =====================================================

// Change management account password
router.put(
  "/change-password",
  managementAuth,
  changeManagementPassword
);

// =====================================================
// Management Notification Preferences
// =====================================================

// Get notification preferences
router.get(
  "/notification-preferences",
  managementAuth,
  getManagementNotificationPreferences
);

// Update notification preferences
router.put(
  "/notification-preferences",
  managementAuth,
  updateManagementNotificationPreferences
);

// =====================================================
// Management Notifications
// =====================================================

// Get logged-in management user's notifications
router.get(
  "/notifications",
  managementAuth,
  getMyManagementNotifications
);

// Mark one notification as read
router.put(
  "/notifications/:id/read",
  managementAuth,
  markManagementNotificationAsRead
);

// Mark all notifications as read
router.put(
  "/notifications/read-all",
  managementAuth,
  markAllManagementNotificationsAsRead
);

export default router;