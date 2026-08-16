import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  FaHospital,
  FaCalendarCheck,
  FaClock,
  FaFileMedical,
  FaPills,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaArrowLeft,
  FaFileInvoiceDollar,
  FaCalendarAlt,
  FaCreditCard,
  FaDownload,
} from "react-icons/fa";

import { jsPDF } from "jspdf";

import {
  getMyInvoiceById,
} from "../../services/billingService";

export default function InvoiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // =====================================================
  // Patient
  // =====================================================

  const getCachedPatient = () => {
    try {
      const data = localStorage.getItem("patient");
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  };

  const patient = getCachedPatient();

  const patientName = patient?.fullName || "Patient";

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("patientToken");
    localStorage.removeItem("patient");

    navigate("/patient/login");
  };

  // =====================================================
  // Fetch Invoice
  // =====================================================

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyInvoiceById(id);

        setInvoice(response?.invoice || null);
      } catch (err) {
        console.error("Patient invoice error:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("patientToken");
          localStorage.removeItem("patient");

          navigate("/patient/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Failed to load invoice."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id, navigate]);

  // =====================================================
  // Currency
  // =====================================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // =====================================================
  // Date
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // Status
  // =====================================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-100 text-emerald-700";

      case "Pending":
        return "bg-amber-100 text-amber-700";

      case "Partially Paid":
        return "bg-blue-100 text-blue-700";

      case "Overdue":
        return "bg-red-100 text-red-700";

      case "Cancelled":
        return "bg-slate-100 text-slate-500";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // =====================================================
  // Download Invoice PDF
  // =====================================================

  const handleDownloadPDF = () => {
    if (!invoice) return;

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();

    const outstanding = Math.max(
      0,
      Number(invoice.amount || 0) -
        Number(invoice.paidAmount || 0)
    );

    // ===================================================
    // Header
    // ===================================================

    doc.setFillColor(37, 99, 235);

    doc.rect(
      0,
      0,
      pageWidth,
      35,
      "F"
    );

    doc.setTextColor(255, 255, 255);

    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");

    doc.text(
      "MediFlow",
      20,
      15
    );

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");

    doc.text(
      "Patient Healthcare Portal",
      20,
      24
    );

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");

    doc.text(
      "INVOICE",
      pageWidth - 20,
      16,
      {
        align: "right",
      }
    );

    // ===================================================
    // Invoice Number
    // ===================================================

    doc.setTextColor(30, 41, 59);

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");

    doc.text(
      invoice.invoiceNumber || "-",
      20,
      50
    );

    // ===================================================
    // Patient Information
    // ===================================================

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");

    doc.text(
      "Patient Information",
      20,
      65
    );

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    doc.text(
      `Name: ${invoice.patient?.fullName || patientName}`,
      20,
      74
    );

    if (invoice.patient?.email) {
      doc.text(
        `Email: ${invoice.patient.email}`,
        20,
        82
      );
    }

    if (invoice.patient?.phone) {
      doc.text(
        `Phone: ${invoice.patient.phone}`,
        20,
        90
      );
    }

    // ===================================================
    // Invoice Information
    // ===================================================

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");

    doc.text(
      "Invoice Information",
      20,
      108
    );

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    doc.text(
      `Service: ${invoice.service || "-"}`,
      20,
      118
    );

    doc.text(
      `Invoice Date: ${formatDate(invoice.invoiceDate)}`,
      20,
      126
    );

    doc.text(
      `Due Date: ${formatDate(invoice.dueDate)}`,
      20,
      134
    );

    doc.text(
      `Payment Method: ${invoice.paymentMethod || "-"}`,
      20,
      142
    );

    doc.text(
      `Status: ${invoice.status || "-"}`,
      20,
      150
    );

    // ===================================================
    // Description
    // ===================================================

    if (invoice.description) {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");

      doc.text(
        "Description",
        20,
        168
      );

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      const descriptionLines =
        doc.splitTextToSize(
          invoice.description,
          pageWidth - 40
        );

      doc.text(
        descriptionLines,
        20,
        178
      );
    }

    // ===================================================
    // Payment Summary
    // ===================================================

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");

    doc.text(
      "Payment Summary",
      20,
      205
    );

    // Total Amount

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    doc.text(
      "Total Amount",
      25,
      218
    );

    doc.setFont("helvetica", "bold");

    doc.text(
      formatCurrency(invoice.amount),
      pageWidth - 25,
      218,
      {
        align: "right",
      }
    );

    // Paid Amount

    doc.setFont("helvetica", "normal");

    doc.text(
      "Paid Amount",
      25,
      230
    );

    doc.setFont("helvetica", "bold");

    doc.text(
      formatCurrency(invoice.paidAmount),
      pageWidth - 25,
      230,
      {
        align: "right",
      }
    );

    // Outstanding

    doc.setFont("helvetica", "normal");

    doc.text(
      "Outstanding",
      25,
      242
    );

    doc.setFont("helvetica", "bold");

    doc.text(
      formatCurrency(outstanding),
      pageWidth - 25,
      242,
      {
        align: "right",
      }
    );

    // ===================================================
    // Divider
    // ===================================================

    doc.setDrawColor(200, 200, 200);

    doc.line(
      20,
      252,
      pageWidth - 20,
      252
    );

    // ===================================================
    // Footer
    // ===================================================

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");

    doc.setTextColor(100, 116, 139);

    doc.text(
      "Thank you for choosing MediFlow.",
      pageWidth / 2,
      270,
      {
        align: "center",
      }
    );

    doc.text(
      "This is a computer-generated invoice.",
      pageWidth / 2,
      278,
      {
        align: "center",
      }
    );

    // ===================================================
    // Download
    // ===================================================

    const invoiceNumber =
      invoice.invoiceNumber || "invoice";

    doc.save(
      `${invoiceNumber}.pdf`
    );
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">

          <div className="w-10 h-10 mx-auto rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />

          <p className="mt-4 text-slate-500">
            Loading invoice...
          </p>

        </div>

      </div>
    );
  }

  // =====================================================
  // Error / Not Found
  // =====================================================

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-slate-100">

        <header className="bg-white border-b border-slate-200">

          <div className="px-4 sm:px-6 lg:px-8 h-20 flex items-center">

            <Link
              to="/patient/dashboard"
              className="flex items-center gap-3"
            >

              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <FaHospital />
              </div>

              <div>

                <h1 className="text-xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-xs text-slate-500">
                  Patient Portal
                </p>

              </div>

            </Link>

          </div>

        </header>

        <main className="px-4 sm:px-6 lg:px-8 py-10">

          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">

            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 text-red-500 flex items-center justify-center text-2xl">
              <FaFileInvoiceDollar />
            </div>

            <h1 className="mt-5 text-xl font-bold text-slate-800">
              Invoice not found
            </h1>

            <p className="mt-2 text-slate-500">
              {error ||
                "The requested invoice could not be found."}
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/patient/billing")
              }
              className="mt-6 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              Back to Billing
            </button>

          </div>

        </main>

      </div>
    );
  }

  // =====================================================
  // Outstanding Amount
  // =====================================================

  const outstanding = Math.max(
    0,
    Number(invoice.amount || 0) -
      Number(invoice.paidAmount || 0)
  );

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">

        <div className="w-full px-4 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Logo */}

            <Link
              to="/patient/dashboard"
              onClick={() =>
                setMobileMenuOpen(false)
              }
              className="flex items-center gap-3"
            >

              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                <FaHospital size={20} />
              </div>

              <div>

                <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-xs text-slate-500">
                  Patient Portal
                </p>

              </div>

            </Link>

            {/* Desktop User */}

            <div className="hidden md:flex items-center gap-4">

              <div className="text-right">

                <p className="text-sm font-semibold text-slate-800">
                  {patientName}
                </p>

                <p className="text-xs text-slate-500">
                  Patient
                </p>

              </div>

              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <FaUser />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50 transition"
              >
                <FaSignOutAlt />
                Logout
              </button>

            </div>

            {/* Mobile Menu */}

            <button
              type="button"
              onClick={() =>
                setMobileMenuOpen((prev) => !prev)
              }
              className="md:hidden p-3 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? (
                <FaTimes size={20} />
              ) : (
                <FaBars size={20} />
              )}
            </button>

          </div>

        </div>

        {/* Mobile Menu */}

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">

            <div className="px-4 py-4 space-y-2">

              <Link
                to="/patient/dashboard"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50"
              >
                <FaHospital />
                Dashboard
              </Link>

              <Link
                to="/patient/book-appointment"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50"
              >
                <FaCalendarCheck />
                Book Appointment
              </Link>

              <Link
                to="/patient/appointments"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50"
              >
                <FaClock />
                My Appointments
              </Link>

              <Link
                to="/patient/records"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50"
              >
                <FaFileMedical />
                Medical Records
              </Link>

              <Link
                to="/patient/prescriptions"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50"
              >
                <FaPills />
                Prescriptions
              </Link>

              <Link
                to="/patient/billing"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-blue-600 font-semibold"
              >
                <FaFileInvoiceDollar />
                Billing
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50"
              >
                <FaSignOutAlt />
                Logout
              </button>

            </div>

          </div>
        )}

      </header>

      {/* =================================================
          MAIN
      ================================================= */}

      <main className="w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8 lg:py-10">

        <div className="max-w-5xl mx-auto">

          {/* =================================================
              BACK TO BILLING
          ================================================= */}

          <Link
            to="/patient/billing"
            className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700"
          >
            <FaArrowLeft />
            Back to Billing
          </Link>

          {/* =================================================
              INVOICE CARD
          ================================================= */}

          <div className="mt-6 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

              <div>

                <div className="flex items-center gap-3">

                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <FaFileInvoiceDollar />
                  </div>

                  <div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                      Invoice Details
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                      {invoice.invoiceNumber}
                    </p>

                  </div>

                </div>

              </div>

              <span
                className={`
                  w-fit
                  px-4
                  py-2
                  rounded-full
                  text-sm
                  font-semibold
                  ${getStatusStyle(invoice.status)}
                `}
              >
                {invoice.status}
              </span>

            </div>

            <hr className="my-8 border-slate-200" />

            {/* =================================================
                INVOICE INFORMATION
            ================================================= */}

            <section>

              <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-4">
                Invoice Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Service
                  </p>

                  <p className="mt-2 font-bold text-slate-800">
                    {invoice.service || "-"}
                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Invoice Date
                  </p>

                  <p className="mt-2 font-bold text-slate-800">
                    {formatDate(invoice.invoiceDate)}
                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Due Date
                  </p>

                  <p className="mt-2 font-bold text-slate-800">
                    {formatDate(invoice.dueDate)}
                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Payment Method
                  </p>

                  <p className="mt-2 font-bold text-slate-800 flex items-center gap-2">
                    <FaCreditCard className="text-blue-600" />
                    {invoice.paymentMethod || "-"}
                  </p>

                </div>

              </div>

              {invoice.description && (
                <div className="mt-4 rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Description
                  </p>

                  <p className="mt-2 text-slate-700">
                    {invoice.description}
                  </p>

                </div>
              )}

            </section>

            {/* =================================================
                PAYMENT SUMMARY
            ================================================= */}

            <section className="mt-8">

              <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-4">
                Payment Summary
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <div className="rounded-2xl bg-blue-50 border border-blue-100 p-5">

                  <p className="text-sm text-blue-700">
                    Total Amount
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-800">
                    {formatCurrency(invoice.amount)}
                  </p>

                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5">

                  <p className="text-sm text-emerald-700">
                    Paid Amount
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-800">
                    {formatCurrency(invoice.paidAmount)}
                  </p>

                </div>

                <div className="rounded-2xl bg-red-50 border border-red-100 p-5">

                  <p className="text-sm text-red-700">
                    Outstanding
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-800">
                    {formatCurrency(outstanding)}
                  </p>

                </div>

              </div>

            </section>

            {/* =================================================
                DATES
            ================================================= */}

            <section className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-5">

                <FaCalendarAlt className="text-blue-600" />

                <div>

                  <p className="text-sm text-slate-500">
                    Invoice Date
                  </p>

                  <p className="font-semibold text-slate-800">
                    {formatDate(invoice.invoiceDate)}
                  </p>

                </div>

              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-5">

                <FaCalendarCheck className="text-blue-600" />

                <div>

                  <p className="text-sm text-slate-500">
                    Due Date
                  </p>

                  <p className="font-semibold text-slate-800">
                    {formatDate(invoice.dueDate)}
                  </p>

                </div>

              </div>

            </section>

            {/* =================================================
                DOWNLOAD PDF
            ================================================= */}

            <section className="mt-8">

              <button
                type="button"
                onClick={handleDownloadPDF}
                className="
                  w-full
                  flex
                  items-center
                  justify-center
                  gap-3
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  py-3.5
                  px-5
                  rounded-xl
                  font-semibold
                  transition
                  shadow-sm
                "
              >

                <FaDownload />

                Download Invoice PDF

              </button>

            </section>

          </div>

        </div>

      </main>

    </div>
  );
}