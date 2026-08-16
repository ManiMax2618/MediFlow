import mongoose from "mongoose";

const billingSchema = new mongoose.Schema(
  {
    // ==========================================
    // Invoice Information
    // ==========================================

    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // ==========================================
    // Patient
    // ==========================================

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    // ==========================================
    // Billing Information
    // ==========================================

    service: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // ==========================================
    // Payment
    // ==========================================

    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "Card",
        "UPI",
        "Bank Transfer",
        "Insurance",
        "Other",
      ],
      default: "Cash",
    },

    // ==========================================
    // Status
    // ==========================================

    status: {
      type: String,
      enum: [
        "Pending",
        "Partially Paid",
        "Paid",
        "Overdue",
        "Cancelled",
      ],
      default: "Pending",
    },

    // ==========================================
    // Dates
    // ==========================================

    invoiceDate: {
      type: Date,
      default: Date.now,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    paidDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// Automatically determine payment status
// ==========================================

billingSchema.pre("save", async function () {
  // If invoice is cancelled, don't change its status
  if (this.status === "Cancelled") {
    return;
  }

  // ==========================================
  // Fully Paid
  // ==========================================

  if (this.paidAmount >= this.amount) {
    this.paidAmount = this.amount;
    this.status = "Paid";

    if (!this.paidDate) {
      this.paidDate = new Date();
    }

    return;
  }

  // ==========================================
  // Partially Paid
  // ==========================================

  if (this.paidAmount > 0) {
    this.status = "Partially Paid";
    this.paidDate = null;

    return;
  }

  // ==========================================
  // Pending / Overdue
  // ==========================================

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(this.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate < today) {
    this.status = "Overdue";
  } else {
    this.status = "Pending";
  }
});

// ==========================================
// Billing Model
// ==========================================

const Billing = mongoose.model(
  "Billing",
  billingSchema
);

export default Billing;