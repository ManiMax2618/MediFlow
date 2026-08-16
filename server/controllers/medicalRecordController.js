import MedicalRecord from "../models/MedicalRecord.js";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

import {
  createNotification,
} from "./patientNotificationController.js";

import {
  createManagementNotification,
} from "./managementNotificationController.js";


// =====================================================
// Create Medical Record
// =====================================================

export const createMedicalRecord = async (req, res) => {
  try {
    const {
      patient,
      doctor,
      recordType,
      symptoms,
      diagnosis,
      prescriptions,
      labResults,
      notes,
      recordDate,
    } = req.body;

    // =================================================
    // Validate required fields
    // =================================================

    if (!patient || !doctor || !diagnosis) {
      return res.status(400).json({
        success: false,
        message:
          "Patient, doctor and diagnosis are required",
      });
    }

    // =================================================
    // Create Medical Record
    // =================================================

    const medicalRecord =
      await MedicalRecord.create({
        patient,
        doctor,
        recordType,
        symptoms,
        diagnosis,
        prescriptions,
        labResults,
        notes,
        recordDate,
      });

    // =================================================
    // Create Patient Notification
    // =================================================

    await createNotification({
      patient,

      title: "Medical Record Updated",

      message:
        "A new medical record has been added to your account.",

      type: "Medical Record",

      relatedId: medicalRecord._id,
    });

    // =================================================
    // Create Management Medical Record Notification
    // =================================================

    await createManagementNotification({
      title: "New Medical Record Created",

      message:
        "A new medical record has been created for a patient.",

      type: "Medical Record",

      relatedId: medicalRecord._id,
    });

    // =================================================
    // Create Prescription Notification
    // =================================================

    if (
      Array.isArray(prescriptions) &&
      prescriptions.length > 0
    ) {
      await createNotification({
        patient,

        title: "New Prescription",

        message:
          "A new prescription has been added to your medical records.",

        type: "Prescription",

        relatedId: medicalRecord._id,
      });
    }

    // =================================================
    // Populate Medical Record
    // =================================================

    const populatedRecord =
      await MedicalRecord.findById(
        medicalRecord._id
      )
        .populate(
          "patient",
          "fullName email phone"
        )
        .populate(
          "doctor",
          "name email specialization department"
        );

    // =================================================
    // Response
    // =================================================

    return res.status(201).json({
      success: true,

      message:
        "Medical record created successfully",

      record: populatedRecord,
    });
  } catch (error) {
    console.error(
      "Create medical record error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Failed to create medical record",

      error: error.message,
    });
  }
};


// =====================================================
// Create Medical Record from Doctor Consultation
// =====================================================

export const createDoctorConsultation = async (
  req,
  res
) => {
  try {
    const { appointmentId } = req.params;

    const {
      symptoms,
      diagnosis,
      prescriptions,
      labResults,
      notes,
      recordDate,
    } = req.body;

    // =================================================
    // Validate logged-in doctor
    // =================================================

    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        message:
          "Doctor authentication required",
      });
    }

    // =================================================
    // Validate appointment ID
    // =================================================

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message:
          "Appointment ID is required",
      });
    }

    // =================================================
    // Validate diagnosis
    // =================================================

    if (!diagnosis || !diagnosis.trim()) {
      return res.status(400).json({
        success: false,
        message:
          "Diagnosis is required",
      });
    }

    // =================================================
    // Find logged-in doctor
    // =================================================

    const doctor =
      await Doctor.findById(
        req.doctorId
      );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message:
          "Doctor not found",
      });
    }

    // =================================================
    // Find appointment
    // =================================================

    const appointment =
      await Appointment.findById(
        appointmentId
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message:
          "Appointment not found",
      });
    }

    // =================================================
    // Verify appointment belongs to logged-in doctor
    // =================================================

    if (
      appointment.doctor !==
      doctor.name
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to create a consultation for this appointment",
      });
    }

    // =================================================
    // Prevent consultation for cancelled appointment
    // =================================================

    if (
      appointment.status ===
      "Cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot create a consultation for a cancelled appointment",
      });
    }

    // =================================================
    // Prevent duplicate consultation
    // =================================================

    const existingRecord =
      await MedicalRecord.findOne({
        patient:
          appointment.patient,

        doctor:
          doctor._id,

        recordDate: {
          $gte: new Date(
            new Date(
              appointment.date
            ).setHours(
              0,
              0,
              0,
              0
            )
          ),

          $lt: new Date(
            new Date(
              appointment.date
            ).setHours(
              23,
              59,
              59,
              999
            )
          ),
        },
      });

    if (existingRecord) {
      return res.status(409).json({
        success: false,
        message:
          "A medical record already exists for this consultation",
      });
    }

    // =================================================
    // Create Medical Record
    // =================================================

    const medicalRecord =
      await MedicalRecord.create({
        patient:
          appointment.patient,

        doctor:
          doctor._id,

        recordType:
          "Consultation",

        symptoms:
          symptoms || "",

        diagnosis:
          diagnosis.trim(),

        prescriptions:
          Array.isArray(
            prescriptions
          )
            ? prescriptions
            : [],

        labResults:
          Array.isArray(
            labResults
          )
            ? labResults
            : [],

        notes:
          notes || "",

        recordDate:
          recordDate
            ? new Date(recordDate)
            : new Date(),

        status:
          "Active",
      });

    // =================================================
    // Mark Appointment as Completed
    // =================================================

    appointment.status =
      "Completed";

    await appointment.save();

    // =================================================
    // Create Patient Medical Record Notification
    // =================================================

    await createNotification({
      patient:
        appointment.patient,

      title:
        "Medical Record Updated",

      message:
        `Dr. ${doctor.name} has added a new medical record from your consultation.`,

      type:
        "Medical Record",

      relatedId:
        medicalRecord._id,
    });

    // =================================================
    // Create Management Medical Record Notification
    // =================================================

    await createManagementNotification({
      title:
        "New Medical Record Created",

      message:
        `Dr. ${doctor.name} has created a new medical record for the patient.`,

      type:
        "Medical Record",

      relatedId:
        medicalRecord._id,
    });

    // =================================================
    // Create Prescription Notification
    // =================================================

    if (
      Array.isArray(
        prescriptions
      ) &&
      prescriptions.length > 0
    ) {
      await createNotification({
        patient:
          appointment.patient,

        title:
          "New Prescription",

        message:
          `Dr. ${doctor.name} has added a new prescription to your medical records.`,

        type:
          "Prescription",

        relatedId:
          medicalRecord._id,
      });
    }

    // =================================================
    // Populate Medical Record
    // =================================================

    const populatedRecord =
      await MedicalRecord.findById(
        medicalRecord._id
      )
        .populate(
          "patient",
          "fullName email phone dateOfBirth gender bloodGroup"
        )
        .populate(
          "doctor",
          "name email phone specialization department qualification"
        );

    // =================================================
    // Response
    // =================================================

    return res.status(201).json({
      success: true,

      message:
        "Consultation completed and medical record created successfully",

      record:
        populatedRecord,

      appointment,
    });
  } catch (error) {
    console.error(
      "Create doctor consultation error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Failed to create doctor consultation",

      error: error.message,
    });
  }
};


// =====================================================
// Get All Medical Records
// =====================================================

export const getAllMedicalRecords = async (
  req,
  res
) => {
  try {
    const records =
      await MedicalRecord.find()
        .populate(
          "patient",
          "fullName email phone"
        )
        .populate(
          "doctor",
          "name email specialization department"
        )
        .sort({
          recordDate: -1,
        });

    return res.status(200).json({
      success: true,

      count:
        records.length,

      records,
    });
  } catch (error) {
    console.error(
      "Get medical records error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Failed to fetch medical records",

      error:
        error.message,
    });
  }
};


// =====================================================
// Get Medical Record By ID
// =====================================================

export const getMedicalRecordById = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    const record =
      await MedicalRecord.findById(
        id
      )
        .populate(
          "patient",
          "fullName email phone dateOfBirth gender"
        )
        .populate(
          "doctor",
          "name email phone specialization department qualification"
        );

    if (!record) {
      return res.status(404).json({
        success: false,
        message:
          "Medical record not found",
      });
    }

    return res.status(200).json({
      success: true,

      record,
    });
  } catch (error) {
    console.error(
      "Get medical record error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Failed to fetch medical record",

      error:
        error.message,
    });
  }
};


// =====================================================
// Get Medical Records By Patient
// =====================================================

export const getMedicalRecordsByPatient =
  async (
    req,
    res
  ) => {
    try {
      const {
        patientId,
      } = req.params;

      const records =
        await MedicalRecord.find({
          patient:
            patientId,
        })
          .populate(
            "doctor",
            "name specialization department qualification"
          )
          .sort({
            recordDate: -1,
          });

      return res.status(200).json({
        success: true,

        count:
          records.length,

        records,
      });
    } catch (error) {
      console.error(
        "Get patient medical records error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch patient medical records",

        error:
          error.message,
      });
    }
  };


// =====================================================
// Get Patient History for Logged-in Doctor
// =====================================================

export const getDoctorPatientHistory =
  async (
    req,
    res
  ) => {
    try {
      const {
        patientId,
      } = req.params;

      const doctorId =
        req.doctorId;

      // =================================================
      // Validate Doctor Authentication
      // =================================================

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          message:
            "Doctor authentication required",
        });
      }

      // =================================================
      // Find Logged-in Doctor
      // =================================================

      const doctor =
        await Doctor.findById(
          doctorId
        );

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message:
            "Doctor not found",
        });
      }

      // =================================================
      // Verify Doctor Has an Appointment With Patient
      // =================================================

      const appointment =
        await Appointment.findOne({
          patient:
            patientId,

          doctor:
            doctor.name,
        });

      if (!appointment) {
        return res.status(403).json({
          success: false,
          message:
            "You are not authorized to view this patient's history",
        });
      }

      // =================================================
      // Get Patient Medical History
      // =================================================

      const records =
        await MedicalRecord.find({
          patient:
            patientId,

          status:
            "Active",
        })
          .populate(
            "doctor",
            "name email phone specialization department qualification"
          )
          .sort({
            recordDate: -1,
          });

      // =================================================
      // Response
      // =================================================

      return res.status(200).json({
        success: true,

        count:
          records.length,

        records,
      });
    } catch (error) {
      console.error(
        "Get doctor patient history error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch patient history",

        error:
          error.message,
      });
    }
  };


// =====================================================
// Get Medical Records By Doctor
// =====================================================

export const getMedicalRecordsByDoctor =
  async (
    req,
    res
  ) => {
    try {
      const {
        doctorId,
      } = req.params;

      const records =
        await MedicalRecord.find({
          doctor:
            doctorId,
        })
          .populate(
            "patient",
            "fullName email phone"
          )
          .sort({
            recordDate: -1,
          });

      return res.status(200).json({
        success: true,

        count:
          records.length,

        records,
      });
    } catch (error) {
      console.error(
        "Get doctor medical records error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch doctor medical records",

        error:
          error.message,
      });
    }
  };


// =====================================================
// Get Logged-in Doctor's Medical Records
// =====================================================

export const getMyDoctorMedicalRecords =
  async (
    req,
    res
  ) => {
    try {
      // =================================================
      // Doctor Authentication
      // =================================================

      const doctorId =
        req.doctorId;

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          message:
            "Doctor authentication required",
        });
      }

      // =================================================
      // Verify Doctor
      // =================================================

      const doctor =
        await Doctor.findById(
          doctorId
        );

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message:
            "Doctor not found",
        });
      }

      // =================================================
      // Get Doctor's Medical Records
      // =================================================

      const records =
        await MedicalRecord.find({
          doctor:
            doctorId,

          status:
            "Active",
        })
          .populate(
            "patient",
            "fullName email phone dateOfBirth gender bloodGroup"
          )
          .populate(
            "doctor",
            "name email phone specialization department qualification"
          )
          .sort({
            recordDate: -1,
          });

      // =================================================
      // Response
      // =================================================

      return res.status(200).json({
        success: true,

        count:
          records.length,

        records,
      });
    } catch (error) {
      console.error(
        "Get logged-in doctor medical records error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch doctor medical records",

        error:
          error.message,
      });
    }
  };


// =====================================================
// Update Medical Record
// =====================================================

export const updateMedicalRecord =
  async (
    req,
    res
  ) => {
    try {
      const {
        id,
      } = req.params;

      const updatedRecord =
        await MedicalRecord.findByIdAndUpdate(
          id,
          req.body,
          {
            new: true,
            runValidators: true,
          }
        )
          .populate(
            "patient",
            "fullName email phone"
          )
          .populate(
            "doctor",
            "name email specialization department"
          );

      if (!updatedRecord) {
        return res.status(404).json({
          success: false,
          message:
            "Medical record not found",
        });
      }

      return res.status(200).json({
        success: true,

        message:
          "Medical record updated successfully",

        record:
          updatedRecord,
      });
    } catch (error) {
      console.error(
        "Update medical record error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to update medical record",

        error:
          error.message,
      });
    }
  };


// =====================================================
// Archive Medical Record
// =====================================================

export const archiveMedicalRecord =
  async (
    req,
    res
  ) => {
    try {
      const {
        id,
      } = req.params;

      const record =
        await MedicalRecord.findByIdAndUpdate(
          id,
          {
            status:
              "Archived",
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!record) {
        return res.status(404).json({
          success: false,
          message:
            "Medical record not found",
        });
      }

      return res.status(200).json({
        success: true,

        message:
          "Medical record archived successfully",

        record,
      });
    } catch (error) {
      console.error(
        "Archive medical record error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to archive medical record",

        error:
          error.message,
      });
    }
  };


// =====================================================
// Get Logged-in Patient Prescriptions
// =====================================================

export const getPatientPrescriptions =
  async (
    req,
    res
  ) => {
    try {
      const patientId =
        req.patientId;

      const records =
        await MedicalRecord.find({
          patient:
            patientId,

          prescriptions: {
            $exists: true,
            $ne: [],
          },
        })
          .populate(
            "doctor",
            "name specialization department qualification"
          )
          .sort({
            recordDate: -1,
          });

      const prescriptions =
        records.map(
          (record) => ({
            recordId:
              record._id,

            recordType:
              record.recordType,

            recordDate:
              record.recordDate,

            diagnosis:
              record.diagnosis,

            doctor:
              record.doctor,

            prescriptions:
              record.prescriptions,

            recordStatus:
              record.status,
          })
        );

      return res.status(200).json({
        success: true,

        count:
          prescriptions.length,

        prescriptions,
      });
    } catch (error) {
      console.error(
        "Get patient prescriptions error:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch patient prescriptions",

        error:
          error.message,
      });
    }
  };