import MedicalRecord from "../models/MedicalRecord.js";

// =====================================================
// Get Logged-in Patient's Medical Records
// =====================================================

export const getMyMedicalRecords = async (req, res) => {
  try {
    const patientId = req.patientId;

    const records = await MedicalRecord.find({
      patient: patientId,
      status: "Active",
    })
      .populate(
        "doctor",
        "name email phone specialization department qualification"
      )
      .sort({ recordDate: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error(
      "Get patient medical records error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch your medical records",
      error: error.message,
    });
  }
};

// =====================================================
// Get Single Medical Record
// Only if it belongs to logged-in patient
// =====================================================

export const getMyMedicalRecordById = async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.patientId;

    const record = await MedicalRecord.findOne({
      _id: id,
      patient: patientId,
      status: "Active",
    })
      .populate(
        "patient",
        "fullName email phone dateOfBirth gender bloodGroup"
      )
      .populate(
        "doctor",
        "name email phone specialization department qualification"
      );

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Medical record not found",
      });
    }

    res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    console.error(
      "Get patient medical record error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch medical record",
      error: error.message,
    });
  }
};

// =====================================================
// Get Logged-in Patient's Prescriptions
// =====================================================

export const getMyPrescriptions = async (req, res) => {
  try {
    const patientId = req.patientId;

    const records = await MedicalRecord.find({
      patient: patientId,
      status: "Active",
      prescriptions: {
        $exists: true,
        $ne: [],
      },
    })
      .populate(
        "doctor",
        "name email phone specialization department qualification"
      )
      .sort({ recordDate: -1 });

    const prescriptions = [];

    records.forEach((record) => {
      if (
        Array.isArray(record.prescriptions) &&
        record.prescriptions.length > 0
      ) {
        record.prescriptions.forEach((medicine) => {
          prescriptions.push({
            ...medicine.toObject(),

            recordId: record._id,

            recordType: record.recordType,

            diagnosis: record.diagnosis,

            symptoms: record.symptoms,

            recordDate: record.recordDate,

            doctor: record.doctor,

            notes: record.notes,
          });
        });
      }
    });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions,
    });
  } catch (error) {
    console.error(
      "Get patient prescriptions error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch your prescriptions",
      error: error.message,
    });
  }
};