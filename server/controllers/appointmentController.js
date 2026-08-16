import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";

import {
  createNotification,
} from "./patientNotificationController.js";

import {
  createDoctorNotification,
} from "./doctorNotificationController.js";

import {
  createManagementNotification,
} from "./managementNotificationController.js";

// =====================================================
// Helper: Convert time to minutes
// =====================================================

const timeToMinutes = (time) => {
  if (!time) return null;

  const match = time
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();

  if (
    hours < 1 ||
    hours > 12 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  if (period === "AM" && hours === 12) {
    hours = 0;
  }

  if (period === "PM" && hours !== 12) {
    hours += 12;
  }

  return hours * 60 + minutes;
};

// =====================================================
// Helper: Check time availability
// =====================================================

const isTimeWithinAvailability = (
  appointmentTime,
  availableTime
) => {
  if (!availableTime) return false;

  const parts = availableTime.split("-");

  if (parts.length !== 2) {
    return false;
  }

  const startTime = timeToMinutes(
    parts[0].trim()
  );

  const endTime = timeToMinutes(
    parts[1].trim()
  );

  const selectedTime = timeToMinutes(
    appointmentTime
  );

  if (
    startTime === null ||
    endTime === null ||
    selectedTime === null
  ) {
    return false;
  }

  return (
    selectedTime >= startTime &&
    selectedTime <= endTime
  );
};

// =====================================================
// Create Appointment
// =====================================================

const createAppointment = async (req, res) => {
  try {
    const {
      department,
      doctor,
      date,
      time,
      reason,
    } = req.body;

    // =================================================
    // Validate required fields
    // =================================================

    if (
      !department ||
      !doctor ||
      !date ||
      !time ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All appointment fields are required",
      });
    }

    // =================================================
    // Check patient
    // =================================================

    const patient = await Patient.findById(
      req.patientId
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // =================================================
    // Check doctor
    // =================================================

    const selectedDoctor = await Doctor.findOne({
      name: doctor,
    });

    if (!selectedDoctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // =================================================
    // Doctor must be active
    // =================================================

    if (selectedDoctor.status !== "Active") {
      return res.status(400).json({
        success: false,
        message:
          "Selected doctor is currently unavailable",
      });
    }

    // =================================================
    // Department must match doctor
    // =================================================

    if (
      selectedDoctor.department.toLowerCase() !==
      department.toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Selected doctor does not belong to this department",
      });
    }

    // =================================================
    // Validate appointment date
    // =================================================

    const appointmentDate = new Date(date);

    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date",
      });
    }

    appointmentDate.setHours(0, 0, 0, 0);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (appointmentDate < today) {
      return res.status(400).json({
        success: false,
        message:
          "Appointment date cannot be in the past",
      });
    }

    // =================================================
    // Check doctor available day
    // =================================================

    const dayName =
      appointmentDate.toLocaleDateString(
        "en-US",
        {
          weekday: "long",
        }
      );

    const doctorAvailableDays =
      selectedDoctor.availableDays || [];

    const isAvailableDay =
      doctorAvailableDays.some(
        (day) =>
          day.toLowerCase() ===
          dayName.toLowerCase()
      );

    if (!isAvailableDay) {
      return res.status(400).json({
        success: false,
        message: `Doctor is not available on ${dayName}`,
      });
    }

    // =================================================
    // Check doctor available time
    // =================================================

    const isAvailableTime =
      isTimeWithinAvailability(
        time,
        selectedDoctor.availableTime
      );

    if (!isAvailableTime) {
      return res.status(400).json({
        success: false,
        message: `Doctor is available only between ${selectedDoctor.availableTime}`,
      });
    }

    // =================================================
    // Prevent duplicate slot
    // =================================================

    const existingAppointment =
      await Appointment.findOne({
        doctor: selectedDoctor.name,
        date: appointmentDate,
        time,
        status: {
          $ne: "Cancelled",
        },
      });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message:
          "This appointment slot is already booked",
      });
    }

    // =================================================
    // Create appointment
    // =================================================

    const appointment =
      await Appointment.create({
        patient: req.patientId,
        department: selectedDoctor.department,
        doctor: selectedDoctor.name,
        date: appointmentDate,
        time,
        reason,
      });

    // =================================================
    // Create Doctor Notification
    // =================================================

    await createDoctorNotification({
      doctor: selectedDoctor._id,

      title: "New Appointment",

      message:
        `${patient.fullName} booked an appointment with you on ` +
        `${appointmentDate.toLocaleDateString(
          "en-IN",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        )} at ${time}.`,

      type: "Appointment",

      relatedId: appointment._id,
    });

    // =================================================
    // Create Management Notification
    // =================================================

    await createManagementNotification({
      title: "New Appointment",

      message:
        `${patient.fullName} booked an appointment with Dr. ${selectedDoctor.name} on ` +
        `${appointmentDate.toLocaleDateString(
          "en-IN",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        )} at ${time}.`,

      type: "Appointment",

      relatedId: appointment._id,
    });

    // =================================================
    // Response
    // =================================================

    return res.status(201).json({
      success: true,
      message:
        "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error(
      "Create appointment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to book appointment",
      error: error.message,
    });
  }
};

// =====================================================
// Get Patient Appointments
// =====================================================

const getMyAppointments = async (req, res) => {
  try {
    const appointments =
      await Appointment.find({
        patient: req.patientId,
      }).sort({
        date: 1,
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error(
      "Get appointments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch appointments",
      error: error.message,
    });
  }
};

// =====================================================
// Get Single Appointment
// =====================================================

const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment =
      await Appointment.findOne({
        _id: id,
        patient: req.patientId,
      });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    console.error(
      "Get appointment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch appointment",
      error: error.message,
    });
  }
};

// =====================================================
// Cancel Appointment - Patient
// =====================================================

const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment =
      await Appointment.findOne({
        _id: id,
        patient: req.patientId,
      });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.status === "Completed") {
      return res.status(400).json({
        success: false,
        message:
          "Completed appointments cannot be cancelled",
      });
    }

    if (appointment.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message:
          "Appointment is already cancelled",
      });
    }

    // =================================================
    // Get patient information
    // =================================================

    const patient = await Patient.findById(
      appointment.patient
    );

    // =================================================
    // Update status
    // =================================================

    appointment.status = "Cancelled";

    await appointment.save();

    // =================================================
    // Create Management Notification
    // =================================================

    await createManagementNotification({
      title: "Appointment Cancelled",

      message:
        `${patient?.fullName || "A patient"} cancelled an appointment with Dr. ${appointment.doctor} scheduled for ` +
        `${new Date(
          appointment.date
        ).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })} at ${appointment.time}.`,

      type: "Status",

      relatedId: appointment._id,
    });

    return res.status(200).json({
      success: true,
      message:
        "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    console.error(
      "Cancel appointment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to cancel appointment",
      error: error.message,
    });
  }
};

// =====================================================
// Get Logged-in Doctor Appointments
// =====================================================

const getDoctorAppointments = async (req, res) => {
  try {
    const doctorId = req.doctorId;

    if (!doctorId) {
      return res.status(401).json({
        success: false,
        message:
          "Doctor authentication required",
      });
    }

    const doctor = await Doctor.findById(
      doctorId
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    const appointments =
      await Appointment.find({
        doctor: doctor.name,
        status: {
          $ne: "Cancelled",
        },
      })
        .populate(
          "patient",
          "fullName email phone dateOfBirth gender bloodGroup"
        )
        .sort({
          date: 1,
          time: 1,
        });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error(
      "Get doctor appointments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch doctor appointments",
      error: error.message,
    });
  }
};

// =====================================================
// Update Appointment Status by Doctor
// =====================================================

const updateDoctorAppointmentStatus =
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // =================================================
      // Validate status
      // =================================================

      const allowedStatuses = [
        "Confirmed",
        "Completed",
        "Cancelled",
      ];

      if (
        !status ||
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid appointment status",
        });
      }

      // =================================================
      // Find logged-in doctor
      // =================================================

      const doctor = await Doctor.findById(
        req.doctorId
      );

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found",
        });
      }

      // =================================================
      // Find appointment
      // =================================================

      const appointment =
        await Appointment.findById(id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message:
            "Appointment not found",
        });
      }

      // =================================================
      // Make sure appointment belongs to doctor
      // =================================================

      if (
        appointment.doctor !== doctor.name
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You are not authorized to update this appointment",
        });
      }

      // =================================================
      // Prevent changing completed appointments
      // =================================================

      if (
        appointment.status === "Completed"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Completed appointments cannot be changed",
        });
      }

      // =================================================
      // Prevent changing cancelled appointments
      // =================================================

      if (
        appointment.status === "Cancelled"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Cancelled appointments cannot be changed",
        });
      }

      // =================================================
      // Store previous status
      // =================================================

      const previousStatus =
        appointment.status;

      // =================================================
      // Get patient information
      // =================================================

      const patient = await Patient.findById(
        appointment.patient
      );

      // =================================================
      // Update status
      // =================================================

      appointment.status = status;

      await appointment.save();

      // =================================================
      // Create Management Notification
      // =================================================

      let managementTitle = "";
      let managementMessage = "";

      if (status === "Confirmed") {
        managementTitle =
          "Appointment Confirmed";

        managementMessage =
          `Appointment with ${patient?.fullName || "the patient"} was confirmed by Dr. ${doctor.name}.`;
      }

      if (status === "Completed") {
        managementTitle =
          "Appointment Completed";

        managementMessage =
          `Appointment with ${patient?.fullName || "the patient"} was completed by Dr. ${doctor.name}.`;
      }

      if (status === "Cancelled") {
        managementTitle =
          "Appointment Cancelled";

        managementMessage =
          `Appointment with ${patient?.fullName || "the patient"} was cancelled by Dr. ${doctor.name}.`;
      }

      if (
        managementTitle &&
        managementMessage
      ) {
        await createManagementNotification({
          title: managementTitle,
          message: managementMessage,
          type: "Status",
          relatedId: appointment._id,
        });
      }

      // =================================================
      // Create Patient Notification
      // =================================================

      // Appointment Confirmed

      if (
        status === "Confirmed" &&
        previousStatus !== "Confirmed"
      ) {
        await createNotification({
          patient: appointment.patient,

          title: "Appointment Confirmed",

          message:
            `Dr. ${doctor.name} has confirmed your appointment for ` +
            `${new Date(
              appointment.date
            ).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })} at ${appointment.time}.`,

          type: "Appointment",

          relatedId: appointment._id,
        });
      }

      // =================================================
      // Appointment Completed
      // =================================================

      if (
        status === "Completed" &&
        previousStatus !== "Completed"
      ) {
        await createNotification({
          patient: appointment.patient,

          title: "Appointment Completed",

          message:
            `Your appointment with Dr. ${doctor.name} on ` +
            `${new Date(
              appointment.date
            ).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })} has been completed.`,

          type: "Appointment",

          relatedId: appointment._id,
        });
      }

      // =================================================
      // Appointment Cancelled
      // =================================================

      if (
        status === "Cancelled" &&
        previousStatus !== "Cancelled"
      ) {
        await createNotification({
          patient: appointment.patient,

          title: "Appointment Cancelled",

          message:
            `Dr. ${doctor.name} has cancelled your appointment scheduled for ` +
            `${new Date(
              appointment.date
            ).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })} at ${appointment.time}.`,

          type: "Appointment",

          relatedId: appointment._id,
        });
      }

      // =================================================
      // Response
      // =================================================

      return res.status(200).json({
        success: true,

        message:
          status === "Confirmed"
            ? "Appointment confirmed successfully"
            : status === "Completed"
            ? "Appointment completed successfully"
            : "Appointment cancelled successfully",

        appointment,
      });
    } catch (error) {
      console.error(
        "Update doctor appointment status error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to update appointment status",
        error: error.message,
      });
    }
  };

// =====================================================
// Get All Appointments - Management Portal
// =====================================================

const getAllAppointments = async (req, res) => {
  try {
    const appointments =
      await Appointment.find()
        .populate(
          "patient",
          "fullName email phone dateOfBirth gender"
        )
        .sort({
          date: 1,
          time: 1,
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error(
      "Get all appointments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch all appointments",
      error: error.message,
    });
  }
};

// =====================================================
// Export Controllers
// =====================================================

export {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
  getAllAppointments,
};