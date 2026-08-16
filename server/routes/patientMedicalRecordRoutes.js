import express from "express";

import patientAuth from "../middleware/patientAuth.js";

import {
  getMyMedicalRecords,
  getMyMedicalRecordById,
  getMyPrescriptions,
} from "../controllers/patientMedicalRecordController.js";

const router = express.Router();

// =====================================================
// Patient Medical Records
// =====================================================

// Get logged-in patient's medical records
router.get(
  "/",
  patientAuth,
  getMyMedicalRecords
);

// Get logged-in patient's prescriptions
router.get(
  "/prescriptions",
  patientAuth,
  getMyPrescriptions
);

// Get single medical record
router.get(
  "/:id",
  patientAuth,
  getMyMedicalRecordById
);

export default router;