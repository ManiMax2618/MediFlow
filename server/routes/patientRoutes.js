import express from "express";

import patientAuth from "../middleware/patientAuth.js";

import {
  registerPatient,
  loginPatient,
  getAllPatients,
  getPatientDashboard,
  getMyProfile,
  updateMyProfile,
  updatePatient,
  deletePatient,
} from "../controllers/patientController.js";

import {
  getMyMedicalRecords,
  getMyMedicalRecordById,
} from "../controllers/patientMedicalRecordController.js";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearAllNotifications,
} from "../controllers/patientNotificationController.js";

const router = express.Router();

// =====================================================
// Patient Authentication
// =====================================================

// Patient Registration
router.post(
  "/register",
  registerPatient
);

// Patient Login
router.post(
  "/login",
  loginPatient
);

// =====================================================
// Management Patient Routes
// =====================================================

// Get all patients
router.get(
  "/",
  getAllPatients
);

// =====================================================
// Logged-in Patient Dashboard
// =====================================================

router.get(
  "/me/dashboard",
  patientAuth,
  getPatientDashboard
);

// =====================================================
// Logged-in Patient Profile
// =====================================================

// Get my profile
router.get(
  "/me/profile",
  patientAuth,
  getMyProfile
);

// Update my profile
router.put(
  "/me/profile",
  patientAuth,
  updateMyProfile
);

// =====================================================
// Logged-in Patient Medical Records
// =====================================================

// Get my medical records
router.get(
  "/me/medical-records",
  patientAuth,
  getMyMedicalRecords
);

// Get one of my medical records
router.get(
  "/me/medical-records/:id",
  patientAuth,
  getMyMedicalRecordById
);

// =====================================================
// Logged-in Patient Notifications
// =====================================================

// Get my notifications
router.get(
  "/me/notifications",
  patientAuth,
  getMyNotifications
);

// Mark one notification as read
router.put(
  "/me/notifications/:id/read",
  patientAuth,
  markNotificationAsRead
);

// Mark all notifications as read
router.put(
  "/me/notifications/read-all",
  patientAuth,
  markAllNotificationsAsRead
);

// Clear all notifications for logged-in patient
router.delete(
  "/me/notifications",
  patientAuth,
  clearAllNotifications
);

// =====================================================
// Patient Update / Delete
// =====================================================

// Management update patient
router.put(
  "/:id",
  updatePatient
);

// Management delete patient
router.delete(
  "/:id",
  deletePatient
);

export default router;