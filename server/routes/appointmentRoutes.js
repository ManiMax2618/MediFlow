import express from "express";

import {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
  getAllAppointments,
} from "../controllers/appointmentController.js";

import patientAuth from "../middleware/patientAuth.js";
import doctorAuthMiddleware from "../middleware/doctorAuthMiddleware.js";
import managementAuth from "../middleware/managementAuth.js";

const router = express.Router();


// =====================================================
// Patient Appointment Routes
// =====================================================

// Create appointment
router.post(
  "/",
  patientAuth,
  createAppointment
);


// Get logged-in patient's appointments
router.get(
  "/my",
  patientAuth,
  getMyAppointments
);


// =====================================================
// Management Appointment Routes
// IMPORTANT: These MUST come before /:id
// =====================================================

// Get all appointments - Management Portal
router.get(
  "/management",
  managementAuth,
  getAllAppointments
);


// =====================================================
// Doctor Appointment Routes
// IMPORTANT: These MUST come before /:id
// =====================================================

// Get logged-in doctor's appointments
router.get(
  "/doctor",
  doctorAuthMiddleware,
  getDoctorAppointments
);


// Update appointment status by doctor
router.put(
  "/doctor/:id/status",
  doctorAuthMiddleware,
  updateDoctorAppointmentStatus
);


// =====================================================
// Patient Single Appointment Routes
// IMPORTANT: Keep /:id AFTER specific routes
// =====================================================

// Get single appointment
router.get(
  "/:id",
  patientAuth,
  getAppointmentById
);


// Cancel appointment by patient
router.put(
  "/:id/cancel",
  patientAuth,
  cancelAppointment
);


export default router;