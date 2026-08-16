import express from "express";

import patientAuth from "../middleware/patientAuth.js";
import managementAuth from "../middleware/managementAuth.js";
import doctorAuthMiddleware from "../middleware/doctorAuthMiddleware.js";

import {
  createMedicalRecord,
  createDoctorConsultation,
  getAllMedicalRecords,
  getMedicalRecordById,
  getMedicalRecordsByPatient,
  getMedicalRecordsByDoctor,
  getMyDoctorMedicalRecords,
  getDoctorPatientHistory,
  updateMedicalRecord,
  archiveMedicalRecord,
  getPatientPrescriptions,
} from "../controllers/medicalRecordController.js";

const router = express.Router();

// =====================================================
// MANAGEMENT MEDICAL RECORD ROUTES
// =====================================================

// Get all medical records
router.get(
  "/",
  managementAuth,
  getAllMedicalRecords
);

// Create medical record
router.post(
  "/",
  managementAuth,
  createMedicalRecord
);

// =====================================================
// PATIENT PRESCRIPTIONS
// IMPORTANT: Keep before /:id
// =====================================================

router.get(
  "/me/prescriptions",
  patientAuth,
  getPatientPrescriptions
);

// =====================================================
// DOCTOR CONSULTATION
// =====================================================

router.post(
  "/consultation/:appointmentId",
  doctorAuthMiddleware,
  createDoctorConsultation
);

// =====================================================
// DOCTOR'S OWN MEDICAL RECORDS
// IMPORTANT:
// Keep this BEFORE /doctor/:doctorId
// =====================================================

router.get(
  "/doctor/my",
  doctorAuthMiddleware,
  getMyDoctorMedicalRecords
);

// =====================================================
// DOCTOR PATIENT HISTORY
// =====================================================

router.get(
  "/doctor/patient/:patientId/history",
  doctorAuthMiddleware,
  getDoctorPatientHistory
);

// =====================================================
// MANAGEMENT - RECORDS BY PATIENT
// =====================================================

router.get(
  "/patient/:patientId",
  managementAuth,
  getMedicalRecordsByPatient
);

// =====================================================
// MANAGEMENT - RECORDS BY DOCTOR
// =====================================================

router.get(
  "/doctor/:doctorId",
  managementAuth,
  getMedicalRecordsByDoctor
);

// =====================================================
// GET SINGLE MEDICAL RECORD
// =====================================================

router.get(
  "/:id",
  managementAuth,
  getMedicalRecordById
);

// =====================================================
// UPDATE MEDICAL RECORD
// =====================================================

router.put(
  "/:id",
  managementAuth,
  updateMedicalRecord
);

// =====================================================
// ARCHIVE MEDICAL RECORD
// =====================================================

router.put(
  "/:id/archive",
  managementAuth,
  archiveMedicalRecord
);

export default router;