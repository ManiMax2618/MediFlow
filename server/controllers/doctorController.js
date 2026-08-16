import Doctor from "../models/Doctor.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  createManagementNotification,
} from "./managementNotificationController.js";

// =============================
// Add Doctor
// =============================
export const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      specialization,
      department,
      experience,
      qualification,
      availableDays,
      availableTime,
      status,
    } = req.body;

    // =============================
    // Validate required fields
    // =============================

    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !specialization ||
      !department ||
      experience === undefined ||
      !qualification
    ) {
      return res.status(400).json({
        message: "All required doctor fields are required",
      });
    }

    // =============================
    // Check existing doctor
    // =============================

    const existingDoctor = await Doctor.findOne({
      email: email.toLowerCase(),
    });

    if (existingDoctor) {
      return res.status(400).json({
        message: "Doctor with this email already exists",
      });
    }

    // =============================
    // Password validation
    // =============================

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    // =============================
    // Hash password
    // =============================

    const hashedPassword = await bcrypt.hash(password, 10);

    // =============================
    // Create doctor
    // =============================

    const doctor = await Doctor.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      specialization,
      department,
      experience,
      qualification,
      availableDays,
      availableTime,
      status: status || "Active",
    });

    // =====================================================
    // Create Management Notification
    // =====================================================

    await createManagementNotification({
      title: "New Doctor Added",
      message: `Dr. ${doctor.name} has been added to the hospital.`,
      type: "Doctor",
      relatedId: doctor._id,
    });

    // =============================
    // Remove password from response
    // =============================

    const doctorResponse = doctor.toObject();

    delete doctorResponse.password;

    res.status(201).json({
      message: "Doctor added successfully",
      doctor: doctorResponse,
    });
  } catch (error) {
    console.error("Add doctor error:", error);

    res.status(500).json({
      message: "Failed to add doctor",
    });
  }
};


// =============================
// Get All Doctors
// =============================
export const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      doctors,
    });
  } catch (error) {
    console.error("Get doctors error:", error);

    res.status(500).json({
      message: "Failed to fetch doctors",
    });
  }
};


// =============================
// Get Single Doctor
// =============================
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select(
      "-password"
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      doctor,
    });
  } catch (error) {
    console.error("Get doctor error:", error);

    res.status(500).json({
      message: "Failed to fetch doctor",
    });
  }
};


// =============================
// Get Logged-in Doctor Profile
// =============================
export const getDoctorProfile = async (req, res) => {
  try {
    const doctorId = req.doctorId;

    if (!doctorId) {
      return res.status(401).json({
        message: "Doctor authentication required",
      });
    }

    const doctor = await Doctor.findById(doctorId).select(
      "-password"
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    res.status(200).json({
      doctor,
    });
  } catch (error) {
    console.error("Get doctor profile error:", error);

    res.status(500).json({
      message: "Failed to fetch doctor profile",
    });
  }
};


// =============================
// Update Doctor
// =============================
export const updateDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      specialization,
      department,
      experience,
      qualification,
      availableDays,
      availableTime,
      status,
    } = req.body;

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    if (name !== undefined) {
      doctor.name = name;
    }

    if (email !== undefined) {
      doctor.email = email.toLowerCase();
    }

    if (phone !== undefined) {
      doctor.phone = phone;
    }

    if (specialization !== undefined) {
      doctor.specialization = specialization;
    }

    if (department !== undefined) {
      doctor.department = department;
    }

    if (experience !== undefined) {
      doctor.experience = experience;
    }

    if (qualification !== undefined) {
      doctor.qualification = qualification;
    }

    if (availableDays !== undefined) {
      doctor.availableDays = availableDays;
    }

    if (availableTime !== undefined) {
      doctor.availableTime = availableTime;
    }

    if (status !== undefined) {
      doctor.status = status;
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          message: "Password must be at least 6 characters",
        });
      }

      doctor.password = await bcrypt.hash(password, 10);
    }

    await doctor.save();

    const doctorResponse = doctor.toObject();

    delete doctorResponse.password;

    res.status(200).json({
      message: "Doctor updated successfully",
      doctor: doctorResponse,
    });
  } catch (error) {
    console.error("Update doctor error:", error);

    res.status(500).json({
      message: "Failed to update doctor",
    });
  }
};


// =============================
// Update Logged-in Doctor Profile
// =============================
export const updateDoctorProfile = async (req, res) => {
  try {
    const doctorId = req.doctorId;

    if (!doctorId) {
      return res.status(401).json({
        message: "Doctor authentication required",
      });
    }

    const {
      name,
      phone,
      specialization,
      department,
      experience,
      qualification,
      availableDays,
      availableTime,
    } = req.body;

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    // =============================
    // Update allowed profile fields
    // =============================

    if (name !== undefined) {
      doctor.name = name.trim();
    }

    if (phone !== undefined) {
      doctor.phone = phone.trim();
    }

    if (specialization !== undefined) {
      doctor.specialization = specialization.trim();
    }

    if (department !== undefined) {
      doctor.department = department.trim();
    }

    if (experience !== undefined) {
      if (Number(experience) < 0) {
        return res.status(400).json({
          message: "Experience cannot be negative",
        });
      }

      doctor.experience = Number(experience);
    }

    if (qualification !== undefined) {
      doctor.qualification = qualification.trim();
    }

    if (availableDays !== undefined) {
      doctor.availableDays = availableDays;
    }

    if (availableTime !== undefined) {
      doctor.availableTime = availableTime;
    }

    await doctor.save();

    const doctorResponse = doctor.toObject();

    delete doctorResponse.password;

    res.status(200).json({
      message: "Profile updated successfully",
      doctor: doctorResponse,
    });
  } catch (error) {
    console.error("Update doctor profile error:", error);

    res.status(500).json({
      message: "Failed to update doctor profile",
    });
  }
};


// =============================
// Delete Doctor
// =============================
export const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(
      req.params.id
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    console.error("Delete doctor error:", error);

    res.status(500).json({
      message: "Failed to delete doctor",
    });
  }
};


// =============================
// Doctor Login
// =============================
export const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const doctor = await Doctor.findOne({
      email: email.toLowerCase(),
    });

    if (!doctor) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!doctor.password) {
      return res.status(401).json({
        message:
          "Doctor account is not configured for login. Please contact the administrator.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      doctor.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (doctor.status !== "Active") {
      return res.status(403).json({
        message: "Doctor account is inactive",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing in .env");

      return res.status(500).json({
        message: "Server authentication configuration error",
      });
    }

    const token = jwt.sign(
      {
        doctorId: doctor._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Doctor login successful",

      token,

      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
        department: doctor.department,
      },
    });
  } catch (error) {
    console.error("Doctor login error:", error);

    res.status(500).json({
      message: "Doctor login failed",
    });
  }
};