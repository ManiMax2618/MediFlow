import mongoose from "mongoose";

const medicalRecordSchema = new mongoose.Schema(
  {
    // Patient associated with this medical record
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    // Doctor who created the medical record
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    // Type of medical record
    recordType: {
      type: String,
      enum: [
        "Consultation",
        "Diagnosis",
        "Prescription",
        "Lab Report",
        "Follow-up",
        "Emergency",
        "Other",
      ],
      default: "Consultation",
      trim: true,
    },

    // Main reason / symptoms reported by patient
    symptoms: {
      type: String,
      trim: true,
      default: "",
    },

    // Doctor's diagnosis
    diagnosis: {
      type: String,
      required: true,
      trim: true,
    },

    // Medicines prescribed
    prescriptions: [
      {
        medicineName: {
          type: String,
          required: true,
          trim: true,
        },

        dosage: {
          type: String,
          required: true,
          trim: true,
        },

        frequency: {
          type: String,
          required: true,
          trim: true,
        },

        duration: {
          type: String,
          required: true,
          trim: true,
        },

        instructions: {
          type: String,
          trim: true,
          default: "",
        },
      },
    ],

    // Lab / test results
    labResults: [
      {
        testName: {
          type: String,
          required: true,
          trim: true,
        },

        result: {
          type: String,
          required: true,
          trim: true,
        },

        normalRange: {
          type: String,
          trim: true,
          default: "",
        },

        notes: {
          type: String,
          trim: true,
          default: "",
        },
      },
    ],

    // Additional doctor notes
    notes: {
      type: String,
      trim: true,
      default: "",
    },

    // Date of medical examination
    recordDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    // Record status
    status: {
      type: String,
      enum: ["Active", "Archived"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

const MedicalRecord = mongoose.model(
  "MedicalRecord",
  medicalRecordSchema
);

export default MedicalRecord;