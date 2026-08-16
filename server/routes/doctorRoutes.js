import express from "express";

import {
  addDoctor,
  getDoctors,
  getDoctorById,
  getDoctorProfile,
  updateDoctor,
  updateDoctorProfile,
  deleteDoctor,
  loginDoctor,
} from "../controllers/doctorController.js";

import doctorAuthMiddleware from "../middleware/doctorAuthMiddleware.js";

const router = express.Router();

// =============================
// Doctor Login
// =============================

router.post("/login", loginDoctor);

// =============================
// Logged-in Doctor Profile
// IMPORTANT: Keep /me before /:id
// =============================

router.get(
  "/me",
  doctorAuthMiddleware,
  getDoctorProfile
);

router.put(
  "/me",
  doctorAuthMiddleware,
  updateDoctorProfile
);

// =============================
// Management Doctor Routes
// =============================

// Add Doctor
router.post("/", addDoctor);

// Get All Doctors
router.get("/", getDoctors);

// Get Single Doctor
router.get("/:id", getDoctorById);

// Update Doctor
router.put("/:id", updateDoctor);

// Delete Doctor
router.delete("/:id", deleteDoctor);

export default router;