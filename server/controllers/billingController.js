import Billing from "../models/Billing.js";
import Patient from "../models/Patient.js";

import {
  createManagementNotification,
} from "./managementNotificationController.js";

// =====================================================
// Helper: Generate Invoice Number
// =====================================================

const generateInvoiceNumber = async () => {
  const lastInvoice = await Billing.findOne()
    .sort({ createdAt: -1 })
    .select("invoiceNumber");

  let nextNumber = 1;

  if (lastInvoice?.invoiceNumber) {
    const match =
      lastInvoice.invoiceNumber.match(/INV-(\d+)/);

    if (match) {
      nextNumber =
        parseInt(match[1], 10) + 1;
    }
  }

  return `INV-${String(nextNumber).padStart(4, "0")}`;
};


// =====================================================
// Create Invoice
// =====================================================

export const createInvoice = async (req, res) => {
  try {
    const {
      patient,
      service,
      description,
      amount,
      paidAmount,
      paymentMethod,
      dueDate,
    } = req.body;

    // ==========================================
    // Validate required fields
    // ==========================================

    if (
      !patient ||
      !service ||
      amount === undefined ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Patient, service, amount and due date are required",
      });
    }

    // ==========================================
    // Validate amount
    // ==========================================

    const invoiceAmount = Number(amount);

    const invoicePaidAmount =
      Number(paidAmount || 0);

    if (
      Number.isNaN(invoiceAmount) ||
      invoiceAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Amount must be greater than 0",
      });
    }

    if (
      Number.isNaN(invoicePaidAmount) ||
      invoicePaidAmount < 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Paid amount cannot be negative",
      });
    }

    if (
      invoicePaidAmount >
      invoiceAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Paid amount cannot be greater than invoice amount",
      });
    }

    // ==========================================
    // Check patient
    // ==========================================

    const existingPatient =
      await Patient.findById(patient);

    if (!existingPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // ==========================================
    // Generate invoice number
    // ==========================================

    const invoiceNumber =
      await generateInvoiceNumber();

    // ==========================================
    // Create invoice
    // ==========================================

    const invoice = await Billing.create({
      invoiceNumber,
      patient,
      service,
      description: description || "",
      amount: invoiceAmount,
      paidAmount: invoicePaidAmount,
      paymentMethod:
        paymentMethod || "Cash",
      dueDate,
    });

    // ==========================================
    // Populate patient
    // ==========================================

    await invoice.populate(
      "patient",
      "fullName email phone"
    );

    // =====================================================
    // MANAGEMENT NOTIFICATION
    // =====================================================

    await createManagementNotification({
      title: "New Invoice Created",
      message:
        `Invoice ${invoice.invoiceNumber} has been created for ${invoice.patient?.fullName || "a patient"} for ₹${invoice.amount}.`,
      type: "Billing",
      relatedId: invoice._id,
    });

    // ==========================================
    // Response
    // ==========================================

    return res.status(201).json({
      success: true,
      message:
        "Invoice created successfully",
      invoice,
    });

  } catch (error) {
    console.error(
      "Create invoice error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create invoice",
      error: error.message,
    });
  }
};


// =====================================================
// Get All Invoices
// =====================================================

export const getAllInvoices = async (
  req,
  res
) => {
  try {
    const invoices =
      await Billing.find()
        .populate(
          "patient",
          "fullName email phone"
        )
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: invoices.length,
      invoices,
    });

  } catch (error) {
    console.error(
      "Get all invoices error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch invoices",
      error: error.message,
    });
  }
};


// =====================================================
// Get Single Invoice
// =====================================================

export const getInvoiceById = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const invoice =
      await Billing.findById(id).populate(
        "patient",
        "fullName email phone dateOfBirth gender address"
      );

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
      "Get invoice error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch invoice",
      error: error.message,
    });
  }
};


// =====================================================
// Update Invoice
// =====================================================

export const updateInvoice = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      patient,
      service,
      description,
      amount,
      dueDate,
      paymentMethod,
    } = req.body;

    const invoice =
      await Billing.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    // ==========================================
    // Prevent editing cancelled invoice
    // ==========================================

    if (invoice.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message:
          "Cancelled invoices cannot be edited",
      });
    }

    // ==========================================
    // Validate patient
    // ==========================================

    if (patient) {
      const existingPatient =
        await Patient.findById(patient);

      if (!existingPatient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      invoice.patient = patient;
    }

    // ==========================================
    // Update fields
    // ==========================================

    if (service !== undefined) {
      invoice.service = service;
    }

    if (description !== undefined) {
      invoice.description = description;
    }

    if (dueDate !== undefined) {
      invoice.dueDate = dueDate;
    }

    if (paymentMethod !== undefined) {
      invoice.paymentMethod =
        paymentMethod;
    }

    // ==========================================
    // Validate amount
    // ==========================================

    if (amount !== undefined) {
      const newAmount = Number(amount);

      if (
        Number.isNaN(newAmount) ||
        newAmount <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Amount must be greater than 0",
        });
      }

      if (
        invoice.paidAmount >
        newAmount
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invoice amount cannot be less than the amount already paid",
        });
      }

      invoice.amount = newAmount;
    }

    // ==========================================
    // Save
    // ==========================================

    await invoice.save();

    // ==========================================
    // Populate patient
    // ==========================================

    await invoice.populate(
      "patient",
      "fullName email phone"
    );

    // =====================================================
    // MANAGEMENT NOTIFICATION
    // =====================================================

    await createManagementNotification({
      title: "Invoice Updated",
      message:
        `Invoice ${invoice.invoiceNumber} for ${invoice.patient?.fullName || "a patient"} has been updated.`,
      type: "Billing",
      relatedId: invoice._id,
    });

    // ==========================================
    // Response
    // ==========================================

    return res.status(200).json({
      success: true,
      message:
        "Invoice updated successfully",
      invoice,
    });

  } catch (error) {
    console.error(
      "Update invoice error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update invoice",
      error: error.message,
    });
  }
};


// =====================================================
// Record Payment
// =====================================================

export const recordPayment = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      amount,
      paymentMethod,
    } = req.body;

    const paymentAmount =
      Number(amount);

    // ==========================================
    // Validate payment
    // ==========================================

    if (
      Number.isNaN(paymentAmount) ||
      paymentAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment amount must be greater than 0",
      });
    }

    // ==========================================
    // Find invoice
    // ==========================================

    const invoice =
      await Billing.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    // ==========================================
    // Prevent payment on cancelled invoice
    // ==========================================

    if (invoice.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message:
          "Payment cannot be recorded for a cancelled invoice",
      });
    }

    // ==========================================
    // Already paid
    // ==========================================

    if (
      invoice.paidAmount >=
      invoice.amount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This invoice is already fully paid",
      });
    }

    // ==========================================
    // Prevent overpayment
    // ==========================================

    const remainingAmount =
      invoice.amount -
      invoice.paidAmount;

    if (
      paymentAmount >
      remainingAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          `Payment cannot exceed remaining amount of ${remainingAmount}`,
      });
    }

    // ==========================================
    // Update payment
    // ==========================================

    invoice.paidAmount +=
      paymentAmount;

    if (paymentMethod) {
      invoice.paymentMethod =
        paymentMethod;
    }

    await invoice.save();

    // ==========================================
    // Populate patient
    // ==========================================

    await invoice.populate(
      "patient",
      "fullName email phone"
    );

    // =====================================================
    // MANAGEMENT PAYMENT NOTIFICATION
    // =====================================================

    await createManagementNotification({
      title: "Payment Received",
      message:
        `Payment of ₹${paymentAmount} received for invoice ${invoice.invoiceNumber} from ${invoice.patient?.fullName || "a patient"}.`,
      type: "Payment",
      relatedId: invoice._id,
    });

    // ==========================================
    // Response
    // ==========================================

    return res.status(200).json({
      success: true,
      message:
        "Payment recorded successfully",
      invoice,
    });

  } catch (error) {
    console.error(
      "Record payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to record payment",
      error: error.message,
    });
  }
};


// =====================================================
// Cancel Invoice
// =====================================================

export const cancelInvoice = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const invoice =
      await Billing.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    // ==========================================
    // Already cancelled
    // ==========================================

    if (invoice.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message:
          "Invoice is already cancelled",
      });
    }

    // ==========================================
    // Paid invoice
    // ==========================================

    if (
      invoice.status === "Paid"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Paid invoices cannot be cancelled",
      });
    }

    // ==========================================
    // Cancel invoice
    // ==========================================

    invoice.status = "Cancelled";

    await invoice.save();

    // ==========================================
    // Populate patient
    // ==========================================

    await invoice.populate(
      "patient",
      "fullName email phone"
    );

    // =====================================================
    // MANAGEMENT NOTIFICATION
    // =====================================================

    await createManagementNotification({
      title: "Invoice Cancelled",
      message:
        `Invoice ${invoice.invoiceNumber} for ${invoice.patient?.fullName || "a patient"} has been cancelled.`,
      type: "Billing",
      relatedId: invoice._id,
    });

    // ==========================================
    // Response
    // ==========================================

    return res.status(200).json({
      success: true,
      message:
        "Invoice cancelled successfully",
      invoice,
    });

  } catch (error) {
    console.error(
      "Cancel invoice error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to cancel invoice",
      error: error.message,
    });
  }
};


// =====================================================
// Billing Statistics
// =====================================================

export const getBillingStats = async (
  req,
  res
) => {
  try {
    const [
      totalInvoices,
      pendingInvoices,
      partiallyPaidInvoices,
      paidInvoices,
      overdueInvoices,
      cancelledInvoices,
    ] = await Promise.all([
      Billing.countDocuments(),

      Billing.countDocuments({
        status: "Pending",
      }),

      Billing.countDocuments({
        status: "Partially Paid",
      }),

      Billing.countDocuments({
        status: "Paid",
      }),

      Billing.countDocuments({
        status: "Overdue",
      }),

      Billing.countDocuments({
        status: "Cancelled",
      }),
    ]);

    // ==========================================
    // Financial totals
    // ==========================================

    const totals =
      await Billing.aggregate([
        {
          $match: {
            status: {
              $ne: "Cancelled",
            },
          },
        },

        {
          $group: {
            _id: null,

            totalAmount: {
              $sum: "$amount",
            },

            totalPaid: {
              $sum: "$paidAmount",
            },
          },
        },
      ]);

    const totalAmount =
      totals[0]?.totalAmount || 0;

    const totalPaid =
      totals[0]?.totalPaid || 0;

    const totalOutstanding =
      totalAmount - totalPaid;

    return res.status(200).json({
      success: true,

      stats: {
        totalInvoices,
        pendingInvoices,
        partiallyPaidInvoices,
        paidInvoices,
        overdueInvoices,
        cancelledInvoices,

        totalAmount,
        totalPaid,
        totalOutstanding,
      },
    });

  } catch (error) {
    console.error(
      "Billing statistics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch billing statistics",
      error: error.message,
    });
  }
};