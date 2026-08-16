import express from "express";

import {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
  recordPayment,
  cancelInvoice,
  getBillingStats,
} from "../controllers/billingController.js";

import {
  getMyInvoices,
  getMyInvoiceById,
} from "../controllers/patientBillingController.js";

import managementAuth from "../middleware/managementAuth.js";
import patientAuth from "../middleware/patientAuth.js";

const router = express.Router();


// =====================================================
// Patient Billing Routes
// IMPORTANT: Keep these BEFORE /:id
// =====================================================

// Get logged-in patient's invoices
router.get(
  "/my",
  patientAuth,
  getMyInvoices
);

// Get single invoice belonging to logged-in patient
router.get(
  "/my/:id",
  patientAuth,
  getMyInvoiceById
);


// =====================================================
// Management Billing Routes
// =====================================================

// Get billing statistics
router.get(
  "/stats",
  managementAuth,
  getBillingStats
);

// Get all invoices
router.get(
  "/",
  managementAuth,
  getAllInvoices
);

// Create invoice
router.post(
  "/",
  managementAuth,
  createInvoice
);

// Get single invoice
router.get(
  "/:id",
  managementAuth,
  getInvoiceById
);

// Update invoice
router.put(
  "/:id",
  managementAuth,
  updateInvoice
);

// Record payment
router.put(
  "/:id/payment",
  managementAuth,
  recordPayment
);

// Cancel invoice
router.put(
  "/:id/cancel",
  managementAuth,
  cancelInvoice
);

export default router;