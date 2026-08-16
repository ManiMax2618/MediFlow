import jwt from "jsonwebtoken";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import MedicalRecord from "../models/MedicalRecord.js";

import {
  createManagementNotification,
} from "./managementNotificationController.js";

// =============================
// Register Patient
// =============================

const registerPatient = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      dateOfBirth,
      gender,
      address,
      bloodGroup,
    } = req.body;

    const existingPatient = await Patient.findOne({
      email,
    });

    if (existingPatient) {
      return res.status(400).json({
        success: false,
        message: "Patient already exists",
      });
    }

    const patient = await Patient.create({
      fullName,
      email,
      password,
      phone,
      dateOfBirth,
      gender,
      address,
      bloodGroup,
    });

    // =====================================================
    // Management Notification
    // =====================================================

    await createManagementNotification({
      title: "New Patient Registered",
      message: `A new patient ${patient.fullName} has registered.`,
      type: "Patient Registration",
      relatedId: patient._id,
    });

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      patient: {
        id: patient._id,
        fullName: patient.fullName,
        email: patient.email,
      },
    });
  } catch (error) {
    console.error(
      "Patient registration error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Patient registration failed",
      error: error.message,
    });
  }
};

// =============================
// Login Patient
// =============================

const loginPatient = async (req, res) => {
  try {
    const { email, password } = req.body;

    const patient = await Patient.findOne({
      email,
    });

    if (!patient) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch =
      await patient.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: patient._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      patient: {
        id: patient._id,
        fullName: patient.fullName,
        email: patient.email,
      },
    });
  } catch (error) {
    console.error(
      "Patient login error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

// =============================
// Get Patient Dashboard
// =============================

const getPatientDashboard = async (
  req,
  res
) => {
  try {
    const patient =
      await Patient.findById(
        req.patientId
      ).select(
        "fullName email phone dateOfBirth gender address bloodGroup"
      );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const [
      appointmentCount,
      doctorCount,
      medicalRecordCount,
      upcomingAppointments,
    ] = await Promise.all([
      // Total appointments belonging to this patient
      Appointment.countDocuments({
        patient: req.patientId,
      }),

      // Currently active doctors
      Doctor.countDocuments({
        status: "Active",
      }),

      // Patient's active medical records
      MedicalRecord.countDocuments({
        patient: req.patientId,
        status: "Active",
      }),

      // Next pending/confirmed appointment
      Appointment.find({
        patient: req.patientId,
        status: {
          $in: [
            "Pending",
            "Confirmed",
          ],
        },
        date: {
          $gte: new Date(),
        },
      })
        .sort({
          date: 1,
          createdAt: 1,
        })
        .limit(1),
    ]);

    // Check profile completeness
    const requiredProfileFields = [
      patient.fullName,
      patient.email,
      patient.phone,
      patient.dateOfBirth,
      patient.gender,
      patient.address,
    ];

    const profileComplete =
      requiredProfileFields.every(
        (field) =>
          field !== undefined &&
          field !== null &&
          String(field).trim() !== ""
      );

    return res.status(200).json({
      success: true,

      patient,

      stats: {
        appointments:
          appointmentCount,
        doctors: doctorCount,
        medicalRecords:
          medicalRecordCount,
        profileComplete,
      },

      upcomingAppointment:
        upcomingAppointments[0] || null,
    });
  } catch (error) {
    console.error(
      "Get patient dashboard error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load patient dashboard",
      error: error.message,
    });
  }
};

// =============================
// Get Logged-in Patient Profile
// =============================

const getMyProfile = async (
  req,
  res
) => {
  try {
    const patient =
      await Patient.findById(
        req.patientId
      ).select("-password");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    return res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    console.error(
      "Get patient profile error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load patient profile",
      error: error.message,
    });
  }
};

// =============================
// Update Logged-in Patient Profile
// =============================

const updateMyProfile = async (
  req,
  res
) => {
  try {
    const {
      fullName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      bloodGroup,
    } = req.body;

    const patient =
      await Patient.findById(
        req.patientId
      );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Check whether email is already used
    // by another patient
    if (
      email &&
      email.toLowerCase() !==
        patient.email
    ) {
      const existingPatient =
        await Patient.findOne({
          email: email.toLowerCase(),
          _id: {
            $ne: req.patientId,
          },
        });

      if (existingPatient) {
        return res.status(400).json({
          success: false,
          message:
            "Email is already registered with another patient",
        });
      }

      patient.email =
        email.toLowerCase();
    }

    if (fullName !== undefined) {
      patient.fullName = fullName;
    }

    if (phone !== undefined) {
      patient.phone = phone;
    }

    if (dateOfBirth !== undefined) {
      patient.dateOfBirth =
        dateOfBirth;
    }

    if (gender !== undefined) {
      patient.gender = gender;
    }

    if (address !== undefined) {
      patient.address = address;
    }

    if (bloodGroup !== undefined) {
      patient.bloodGroup =
        bloodGroup;
    }

    await patient.save();

    return res.status(200).json({
      success: true,
      message:
        "Profile updated successfully",

      patient: {
        id: patient._id,
        fullName:
          patient.fullName,
        email: patient.email,
        phone: patient.phone,
        dateOfBirth:
          patient.dateOfBirth,
        gender: patient.gender,
        address: patient.address,
        bloodGroup:
          patient.bloodGroup,
      },
    });
  } catch (error) {
    console.error(
      "Update patient profile error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update patient profile",
      error: error.message,
    });
  }
};

// =============================
// Get All Patients
// =============================

const getAllPatients = async (
  req,
  res
) => {
  try {
    const patients =
      await Patient.find().select(
        "-password"
      );

    res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    });
  } catch (error) {
    console.error(
      "Get all patients error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch patients",
      error: error.message,
    });
  }
};

// =============================
// Update Patient
// =============================

const updatePatient = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      fullName,
      email,
      password,
      phone,
      dateOfBirth,
      gender,
      address,
      bloodGroup,
    } = req.body;

    const patient =
      await Patient.findById(id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    patient.fullName = fullName;
    patient.email = email;
    patient.phone = phone;
    patient.dateOfBirth =
      dateOfBirth;
    patient.gender = gender;
    patient.address = address;
    patient.bloodGroup =
      bloodGroup;

    // Update password only when provided
    if (
      password &&
      password.trim() !== ""
    ) {
      patient.password = password;
    }

    await patient.save();

    res.status(200).json({
      success: true,
      message:
        "Patient updated successfully",

      patient: {
        id: patient._id,
        fullName:
          patient.fullName,
        email: patient.email,
        phone: patient.phone,
        dateOfBirth:
          patient.dateOfBirth,
        gender: patient.gender,
        address: patient.address,
        bloodGroup:
          patient.bloodGroup,
      },
    });
  } catch (error) {
    console.error(
      "Update patient error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update patient",
      error: error.message,
    });
  }
};

// =============================
// Delete Patient
// =============================

const deletePatient = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const patient =
      await Patient.findById(id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    await Patient.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message:
        "Patient deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete patient error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to delete patient",
      error: error.message,
    });
  }
};

export {
  registerPatient,
  loginPatient,
  getAllPatients,
  getPatientDashboard,
  getMyProfile,
  updateMyProfile,
  updatePatient,
  deletePatient,
};