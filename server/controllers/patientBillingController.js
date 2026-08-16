import Billing from "../models/Billing.js";

// =====================================================
// Get Logged-in Patient's Invoices
// =====================================================

export const getMyInvoices = async (req, res) => {
  try {
    const patientId = req.patientId;

    const invoices = await Billing.find({
      patient: patientId,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: invoices.length,
      invoices,
    });
  } catch (error) {
    console.error(
      "Get patient invoices error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your invoices",
      error: error.message,
    });
  }
};


// =====================================================
// Get Single Invoice for Logged-in Patient
// =====================================================

export const getMyInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.patientId;

    const invoice = await Billing.findOne({
      _id: id,
      patient: patientId,
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    return res.status(200).json({
      success: true,
      invoice,
    });
  } catch (error) {
    console.error(
      "Get patient invoice error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch invoice",
      error: error.message,
    });
  }
};