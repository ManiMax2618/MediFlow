import { useEffect, useMemo, useState } from "react";

import {
  FaSearch,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaCheckCircle,
  FaExclamationCircle,
  FaEye,
  FaTimes,
  FaUserInjured,
  FaCalendarAlt,
  FaCreditCard,
  FaPlus,
} from "react-icons/fa";

import { toast } from "react-hot-toast";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

import {
  getAllInvoices,
  getBillingStats,
  createInvoice,
  recordPayment,
  cancelInvoice,
} from "../../services/billingService";

import { getPatients } from "../../services/patientService";

export default function Billing() {
  // =====================================================
  // Billing Data
  // =====================================================

  const [invoices, setInvoices] = useState([]);

  const [stats, setStats] = useState({
    totalInvoices: 0,
    pendingInvoices: 0,
    partiallyPaidInvoices: 0,
    paidInvoices: 0,
    overdueInvoices: 0,
    cancelledInvoices: 0,
    totalAmount: 0,
    totalPaid: 0,
    totalOutstanding: 0,
  });

  // =====================================================
  // Search / Filter
  // =====================================================

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // =====================================================
  // Loading
  // =====================================================

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // View Invoice
  // =====================================================

  const [selectedInvoice, setSelectedInvoice] =
    useState(null);

  // =====================================================
  // Record Payment
  // =====================================================

  const [paymentInvoice, setPaymentInvoice] =
    useState(null);

  const [paymentAmount, setPaymentAmount] =
    useState("");

  const [paymentMethod, setPaymentMethod] =
    useState("Cash");

  const [paymentLoading, setPaymentLoading] =
    useState(false);

  // =====================================================
  // Create Invoice
  // =====================================================

  const [openCreateModal, setOpenCreateModal] =
    useState(false);

  const [patients, setPatients] = useState([]);

  const [patientsLoading, setPatientsLoading] =
    useState(false);

  const [createLoading, setCreateLoading] =
    useState(false);

  const [invoiceForm, setInvoiceForm] = useState({
    patient: "",
    service: "",
    description: "",
    amount: "",
    paidAmount: "0",
    paymentMethod: "Cash",
    dueDate: "",
  });

  // =====================================================
  // Fetch Billing Data
  // =====================================================

  const fetchBillingData = async () => {
    try {
      setLoading(true);
      setError("");

      const [invoiceResponse, statsResponse] =
        await Promise.all([
          getAllInvoices(),
          getBillingStats(),
        ]);

      setInvoices(
        invoiceResponse.invoices || []
      );

      setStats(
        statsResponse.stats || {
          totalInvoices: 0,
          pendingInvoices: 0,
          partiallyPaidInvoices: 0,
          paidInvoices: 0,
          overdueInvoices: 0,
          cancelledInvoices: 0,
          totalAmount: 0,
          totalPaid: 0,
          totalOutstanding: 0,
        }
      );
    } catch (error) {
      console.error(
        "Failed to fetch billing data:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load billing data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, []);

  // =====================================================
  // Fetch Patients For Create Invoice
  // =====================================================

  const fetchPatients = async () => {
    try {
      setPatientsLoading(true);

      const response = await getPatients();

      setPatients(response.patients || []);
    } catch (error) {
      console.error(
        "Failed to fetch patients:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to load patients"
      );
    } finally {
      setPatientsLoading(false);
    }
  };

  // =====================================================
  // Open Create Invoice Modal
  // =====================================================

  const handleOpenCreateModal = () => {
    setInvoiceForm({
      patient: "",
      service: "",
      description: "",
      amount: "",
      paidAmount: "0",
      paymentMethod: "Cash",
      dueDate: "",
    });

    setOpenCreateModal(true);

    fetchPatients();
  };

  // =====================================================
  // Close Create Invoice Modal
  // =====================================================

  const handleCloseCreateModal = () => {
    if (createLoading) return;

    setOpenCreateModal(false);

    setInvoiceForm({
      patient: "",
      service: "",
      description: "",
      amount: "",
      paidAmount: "0",
      paymentMethod: "Cash",
      dueDate: "",
    });
  };

  // =====================================================
  // Handle Form Change
  // =====================================================

  const handleInvoiceChange = (e) => {
    const { name, value } = e.target;

    setInvoiceForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // Create Invoice
  // =====================================================

  const handleCreateInvoice = async (e) => {
    e.preventDefault();

    const {
      patient,
      service,
      description,
      amount,
      paidAmount,
      paymentMethod,
      dueDate,
    } = invoiceForm;

    // -----------------------------------------
    // Required validation
    // -----------------------------------------

    if (!patient) {
      toast.error("Please select a patient");
      return;
    }

    if (!service.trim()) {
      toast.error("Please enter a service");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      toast.error(
        "Amount must be greater than 0"
      );
      return;
    }

    if (
      paidAmount === "" ||
      Number(paidAmount) < 0
    ) {
      toast.error(
        "Paid amount cannot be negative"
      );
      return;
    }

    if (
      Number(paidAmount) >
      Number(amount)
    ) {
      toast.error(
        "Paid amount cannot be greater than invoice amount"
      );
      return;
    }

    if (!dueDate) {
      toast.error("Please select a due date");
      return;
    }

    try {
      setCreateLoading(true);

      const response = await createInvoice({
        patient,
        service: service.trim(),
        description: description.trim(),
        amount: Number(amount),
        paidAmount: Number(paidAmount || 0),
        paymentMethod,
        dueDate,
      });

      toast.success(
        response.message ||
          "Invoice created successfully"
      );

      setOpenCreateModal(false);

      setInvoiceForm({
        patient: "",
        service: "",
        description: "",
        amount: "",
        paidAmount: "0",
        paymentMethod: "Cash",
        dueDate: "",
      });

      await fetchBillingData();
    } catch (error) {
      console.error(
        "Create invoice error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to create invoice"
      );
    } finally {
      setCreateLoading(false);
    }
  };

  // =====================================================
  // Filter Invoices
  // =====================================================

  const filteredInvoices = useMemo(() => {
    const searchText =
      search.toLowerCase().trim();

    return invoices.filter((invoice) => {
      const invoiceNumber =
        invoice.invoiceNumber
          ?.toLowerCase() || "";

      const patientName =
        invoice.patient?.fullName
          ?.toLowerCase() || "";

      const patientEmail =
        invoice.patient?.email
          ?.toLowerCase() || "";

      const service =
        invoice.service
          ?.toLowerCase() || "";

      const matchesSearch =
        invoiceNumber.includes(
          searchText
        ) ||
        patientName.includes(
          searchText
        ) ||
        patientEmail.includes(
          searchText
        ) ||
        service.includes(
          searchText
        );

      const matchesStatus =
        statusFilter === "All" ||
        invoice.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    invoices,
    search,
    statusFilter,
  ]);

  // =====================================================
  // Currency Formatter
  // =====================================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(amount || 0);
  };

  // =====================================================
  // Date Formatter
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(
      date
    ).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // Status Style
  // =====================================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-100 text-amber-700";

      case "Partially Paid":
        return "bg-blue-100 text-blue-700";

      case "Paid":
        return "bg-emerald-100 text-emerald-700";

      case "Overdue":
        return "bg-red-100 text-red-700";

      case "Cancelled":
        return "bg-slate-100 text-slate-500";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // =====================================================
  // View Invoice
  // =====================================================

  const handleViewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
  };

  // =====================================================
  // Close Invoice Modal
  // =====================================================

  const handleCloseModal = () => {
    setSelectedInvoice(null);
  };

  // =====================================================
  // Open Record Payment Modal
  // =====================================================

  const handleOpenPaymentModal = (invoice) => {
    setPaymentInvoice(invoice);
    setPaymentAmount("");
    setPaymentMethod(invoice.paymentMethod || "Cash");
  };

  // =====================================================
  // Close Record Payment Modal
  // =====================================================

  const handleClosePaymentModal = () => {
    if (paymentLoading) return;

    setPaymentInvoice(null);
    setPaymentAmount("");
    setPaymentMethod("Cash");
  };

  // =====================================================
  // Record Payment
  // =====================================================

  const handleRecordPayment = async (e) => {
    e.preventDefault();

    if (!paymentInvoice) return;

    const amount = Number(paymentAmount);

    const outstanding =
      Number(paymentInvoice.amount || 0) -
      Number(paymentInvoice.paidAmount || 0);

    if (!paymentAmount || amount <= 0) {
      toast.error("Payment amount must be greater than 0");
      return;
    }

    if (amount > outstanding) {
      toast.error(
        `Payment cannot exceed remaining amount of ${formatCurrency(outstanding)}`
      );
      return;
    }

    try {
      setPaymentLoading(true);

      const response = await recordPayment(
        paymentInvoice._id,
        {
          amount,
          paymentMethod,
        }
      );

      toast.success(
        response.message ||
          "Payment recorded successfully"
      );

      setPaymentInvoice(null);
      setPaymentAmount("");
      setPaymentMethod("Cash");

      await fetchBillingData();
    } catch (error) {
      console.error(
        "Record payment error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to record payment"
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // =====================================================
  // Cancel Invoice
  // =====================================================

  const handleCancelInvoice = async (invoice) => {
    if (invoice.status === "Paid") {
      toast.error("Paid invoices cannot be cancelled");
      return;
    }

    if (invoice.status === "Cancelled") {
      toast.error("Invoice is already cancelled");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel invoice ${invoice.invoiceNumber}?`
    );

    if (!confirmed) return;

    try {
      const response = await cancelInvoice(
        invoice._id
      );

      toast.success(
        response.message ||
          "Invoice cancelled successfully"
      );

      await fetchBillingData();
    } catch (error) {
      console.error(
        "Cancel invoice error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to cancel invoice"
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full">

        {/* =================================================
            PAGE HEADER
        ================================================== */}

        <div
          className="
            flex
            flex-col
            sm:flex-row
            sm:items-center
            sm:justify-between
            gap-4
          "
        >
          <div>
            <h1
              className="
                text-3xl
                lg:text-4xl
                font-bold
                text-slate-900
              "
            >
              Billing
            </h1>

            <p className="mt-2 text-slate-600">
              Manage hospital invoices and
              payments
            </p>
          </div>

          {/* Create Invoice */}

          <button
            type="button"
            onClick={
              handleOpenCreateModal
            }
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              bg-blue-600
              hover:bg-blue-700
              text-white
              px-5
              py-3
              rounded-xl
              font-semibold
              transition
              shadow-sm
              w-full
              sm:w-auto
            "
          >
            <FaPlus />

            Create Invoice
          </button>
        </div>


        {/* =================================================
            STATISTICS
        ================================================== */}

        <div
          className="
            mt-8
            grid
            grid-cols-1
            sm:grid-cols-2
            xl:grid-cols-4
            gap-5
          "
        >

          {/* Total Invoices */}

          <div
            className="
              bg-white
              rounded-2xl
              border
              border-slate-200
              p-6
              shadow-sm
            "
          >
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Total Invoices
                </p>

                <h2 className="text-3xl font-bold text-slate-800 mt-2">
                  {stats.totalInvoices}
                </h2>

                <p className="text-xs text-slate-400 mt-2">
                  All invoices
                </p>
              </div>

              <div
                className="
                  w-12
                  h-12
                  rounded-xl
                  bg-blue-100
                  text-blue-600
                  flex
                  items-center
                  justify-center
                "
              >
                <FaFileInvoiceDollar
                  size={20}
                />
              </div>

            </div>
          </div>


          {/* Total Amount */}

          <div
            className="
              bg-white
              rounded-2xl
              border
              border-slate-200
              p-6
              shadow-sm
            "
          >
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Total Amount
                </p>

                <h2 className="text-2xl font-bold text-slate-800 mt-2">
                  {formatCurrency(
                    stats.totalAmount
                  )}
                </h2>

                <p className="text-xs text-slate-400 mt-2">
                  Total billed
                </p>
              </div>

              <div
                className="
                  w-12
                  h-12
                  rounded-xl
                  bg-violet-100
                  text-violet-600
                  flex
                  items-center
                  justify-center
                "
              >
                <FaMoneyBillWave
                  size={20}
                />
              </div>

            </div>
          </div>


          {/* Total Paid */}

          <div
            className="
              bg-white
              rounded-2xl
              border
              border-slate-200
              p-6
              shadow-sm
            "
          >
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Total Paid
                </p>

                <h2 className="text-2xl font-bold text-slate-800 mt-2">
                  {formatCurrency(
                    stats.totalPaid
                  )}
                </h2>

                <p className="text-xs text-slate-400 mt-2">
                  Payments received
                </p>
              </div>

              <div
                className="
                  w-12
                  h-12
                  rounded-xl
                  bg-emerald-100
                  text-emerald-600
                  flex
                  items-center
                  justify-center
                "
              >
                <FaCheckCircle
                  size={20}
                />
              </div>

            </div>
          </div>


          {/* Outstanding */}

          <div
            className="
              bg-white
              rounded-2xl
              border
              border-slate-200
              p-6
              shadow-sm
            "
          >
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Outstanding
                </p>

                <h2 className="text-2xl font-bold text-slate-800 mt-2">
                  {formatCurrency(
                    stats.totalOutstanding
                  )}
                </h2>

                <p className="text-xs text-slate-400 mt-2">
                  Amount remaining
                </p>
              </div>

              <div
                className="
                  w-12
                  h-12
                  rounded-xl
                  bg-amber-100
                  text-amber-600
                  flex
                  items-center
                  justify-center
                "
              >
                <FaExclamationCircle
                  size={20}
                />
              </div>

            </div>
          </div>

        </div>


        {/* =================================================
            SEARCH
        ================================================== */}

        <div className="mt-8">

          <div className="relative w-full">

            <FaSearch
              className="
                absolute
                left-5
                top-1/2
                -translate-y-1/2
                text-slate-400
              "
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Search patient, invoice or service..."
              className="
                w-full
                rounded-2xl
                border
                border-slate-300
                bg-white
                pl-12
                pr-5
                py-4
                text-slate-700
                outline-none
                transition
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-100
              "
            />

          </div>

        </div>


        {/* =================================================
            STATUS FILTERS
        ================================================== */}

        <div
          className="
            mt-6
            flex
            gap-2
            overflow-x-auto
            pb-2
            scrollbar-thin
          "
        >

          {[
            "All",
            "Pending",
            "Partially Paid",
            "Paid",
            "Overdue",
            "Cancelled",
          ].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() =>
                setStatusFilter(
                  status
                )
              }
              className={`
                flex-shrink-0
                px-5
                py-2.5
                rounded-xl
                text-sm
                font-semibold
                transition
                ${
                  statusFilter === status
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }
              `}
            >
              {status}
            </button>
          ))}

        </div>


        {/* =================================================
            ERROR
        ================================================== */}

        {error && (
          <div
            className="
              mt-6
              rounded-2xl
              border
              border-red-100
              bg-red-50
              p-5
              text-red-600
            "
          >
            {error}
          </div>
        )}


        {/* =================================================
            LOADING
        ================================================== */}

        {loading && (
          <div
            className="
              mt-10
              flex
              justify-center
              items-center
              py-16
            "
          >
            <div
              className="
                w-10
                h-10
                rounded-full
                border-4
                border-blue-100
                border-t-blue-600
                animate-spin
              "
            />
          </div>
        )}


        {/* =================================================
            EMPTY STATE
        ================================================== */}

        {!loading &&
          !error &&
          filteredInvoices.length === 0 && (
            <div
              className="
                mt-8
                bg-white
                rounded-3xl
                border
                border-slate-200
                p-10
                text-center
              "
            >

              <div
                className="
                  w-16
                  h-16
                  mx-auto
                  rounded-2xl
                  bg-blue-100
                  text-blue-600
                  flex
                  items-center
                  justify-center
                  text-2xl
                "
              >
                <FaFileInvoiceDollar />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                No invoices found
              </h2>

              <p className="mt-2 text-slate-500">
                No billing records match
                your search or filter.
              </p>

              <button
                type="button"
                onClick={
                  handleOpenCreateModal
                }
                className="
                  mt-5
                  inline-flex
                  items-center
                  gap-2
                  px-5
                  py-3
                  rounded-xl
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  font-semibold
                  transition
                "
              >
                <FaPlus />
                Create First Invoice
              </button>

            </div>
          )}


        {/* =================================================
            DESKTOP TABLE
        ================================================== */}

        {!loading &&
          !error &&
          filteredInvoices.length > 0 && (
            <div
              className="
                hidden
                lg:block
                mt-8
                bg-white
                rounded-3xl
                border
                border-slate-200
                shadow-sm
                overflow-hidden
              "
            >

              <div className="overflow-x-auto">

                <table className="w-full">

                  <thead>

                    <tr
                      className="
                        bg-slate-50
                        border-b
                        border-slate-200
                      "
                    >

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Invoice
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Patient
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Service
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Amount
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Due Date
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Status
                      </th>

                      <th className="text-right px-6 py-5 text-sm font-bold text-slate-700">
                        Action
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {filteredInvoices.map(
                      (invoice) => (
                        <tr
                          key={
                            invoice._id
                          }
                          className="
                            border-b
                            border-slate-100
                            last:border-b-0
                            hover:bg-slate-50
                            transition
                          "
                        >

                          {/* Invoice */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-3">

                              <div
                                className="
                                  w-10
                                  h-10
                                  rounded-xl
                                  bg-blue-100
                                  text-blue-600
                                  flex
                                  items-center
                                  justify-center
                                  flex-shrink-0
                                "
                              >
                                <FaFileInvoiceDollar />
                              </div>

                              <div>

                                <p className="font-semibold text-slate-800">
                                  {
                                    invoice.invoiceNumber
                                  }
                                </p>

                                <p className="text-xs text-slate-500">
                                  {
                                    formatDate(
                                      invoice.invoiceDate
                                    )
                                  }
                                </p>

                              </div>

                            </div>

                          </td>


                          {/* Patient */}

                          <td className="px-6 py-5">

                            <div>

                              <p className="font-semibold text-slate-800">
                                {
                                  invoice.patient
                                    ?.fullName ||
                                  "Unknown Patient"
                                }
                              </p>

                              <p className="text-xs text-slate-500">
                                {
                                  invoice.patient
                                    ?.email || ""
                                }
                              </p>

                            </div>

                          </td>


                          {/* Service */}

                          <td className="px-6 py-5">

                            <p className="font-medium text-slate-700">
                              {
                                invoice.service
                              }
                            </p>

                            {invoice.description && (
                              <p className="text-xs text-slate-500 mt-1">
                                {
                                  invoice.description
                                }
                              </p>
                            )}

                          </td>


                          {/* Amount */}

                          <td className="px-6 py-5">

                            <p className="font-bold text-slate-800">
                              {formatCurrency(
                                invoice.amount
                              )}
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                              Paid:{" "}
                              {formatCurrency(
                                invoice.paidAmount
                              )}
                            </p>

                          </td>


                          {/* Due Date */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-2">

                              <FaCalendarAlt className="text-blue-500" />

                              <span className="text-slate-700">
                                {formatDate(
                                  invoice.dueDate
                                )}
                              </span>

                            </div>

                          </td>


                          {/* Status */}

                          <td className="px-6 py-5">

                            <span
                              className={`
                                inline-flex
                                px-3
                                py-1.5
                                rounded-full
                                text-xs
                                font-semibold
                                ${getStatusStyle(
                                  invoice.status
                                )}
                              `}
                            >
                              {
                                invoice.status
                              }
                            </span>

                          </td>


                          {/* Action */}

                          <td className="px-6 py-5 text-right">

                            <div className="flex items-center justify-end gap-2">

                              {/* View */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleViewInvoice(
                                    invoice
                                  )
                                }
                                className="
                                  inline-flex
                                  items-center
                                  justify-center
                                  w-10
                                  h-10
                                  rounded-xl
                                  bg-blue-50
                                  text-blue-600
                                  hover:bg-blue-100
                                  hover:scale-105
                                  transition
                                "
                                title="View invoice"
                              >
                                <FaEye />
                              </button>

                              {/* Record Payment */}
                              {invoice.status !== "Paid" &&
                                invoice.status !== "Cancelled" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenPaymentModal(
                                        invoice
                                      )
                                    }
                                    className="
                                      inline-flex
                                      items-center
                                      justify-center
                                      w-10
                                      h-10
                                      rounded-xl
                                      bg-emerald-50
                                      text-emerald-600
                                      hover:bg-emerald-100
                                      hover:scale-105
                                      transition
                                    "
                                    title="Record payment"
                                  >
                                    <FaMoneyBillWave />
                                  </button>
                                )}

                              {/* Cancel */}
                              {invoice.status !== "Paid" &&
                                invoice.status !== "Cancelled" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCancelInvoice(
                                        invoice
                                      )
                                    }
                                    className="
                                      inline-flex
                                      items-center
                                      justify-center
                                      w-10
                                      h-10
                                      rounded-xl
                                      bg-red-50
                                      text-red-600
                                      hover:bg-red-100
                                      hover:scale-105
                                      transition
                                    "
                                    title="Cancel invoice"
                                  >
                                    <FaTimes />
                                  </button>
                                )}

                            </div>

                          </td>

                        </tr>
                      )
                    )}

                  </tbody>

                </table>

              </div>

            </div>
          )}


        {/* =================================================
            MOBILE CARDS
        ================================================== */}

        {!loading &&
          !error &&
          filteredInvoices.length > 0 && (
            <div
              className="
                lg:hidden
                mt-8
                space-y-4
              "
            >

              {filteredInvoices.map(
                (invoice) => (
                  <div
                    key={invoice._id}
                    className="
                      bg-white
                      rounded-2xl
                      border
                      border-slate-200
                      p-5
                      shadow-sm
                    "
                  >

                    <div
                      className="
                        flex
                        items-start
                        justify-between
                        gap-3
                      "
                    >

                      <div className="flex items-center gap-3">

                        <div
                          className="
                            w-11
                            h-11
                            rounded-xl
                            bg-blue-100
                            text-blue-600
                            flex
                            items-center
                            justify-center
                          "
                        >
                          <FaFileInvoiceDollar />
                        </div>

                        <div>

                          <h3 className="font-bold text-slate-800">
                            {
                              invoice.invoiceNumber
                            }
                          </h3>

                          <p className="text-sm text-slate-500">
                            {
                              invoice.patient
                                ?.fullName ||
                              "Unknown Patient"
                            }
                          </p>

                        </div>

                      </div>


                      <span
                        className={`
                          flex-shrink-0
                          px-3
                          py-1
                          rounded-full
                          text-xs
                          font-semibold
                          ${getStatusStyle(
                            invoice.status
                          )}
                        `}
                      >
                        {
                          invoice.status
                        }
                      </span>

                    </div>


                    <div className="mt-5 space-y-3">

                      <div className="flex items-center justify-between gap-4">

                        <span className="text-sm text-slate-500">
                          Service
                        </span>

                        <span className="text-sm font-semibold text-slate-700 text-right">
                          {
                            invoice.service
                          }
                        </span>

                      </div>


                      <div className="flex items-center justify-between gap-4">

                        <span className="text-sm text-slate-500">
                          Amount
                        </span>

                        <span className="text-sm font-bold text-slate-800">
                          {formatCurrency(
                            invoice.amount
                          )}
                        </span>

                      </div>


                      <div className="flex items-center justify-between gap-4">

                        <span className="text-sm text-slate-500">
                          Paid
                        </span>

                        <span className="text-sm font-semibold text-emerald-600">
                          {formatCurrency(
                            invoice.paidAmount
                          )}
                        </span>

                      </div>


                      <div className="flex items-center justify-between gap-4">

                        <span className="text-sm text-slate-500">
                          Due Date
                        </span>

                        <span className="text-sm font-semibold text-slate-700">
                          {formatDate(
                            invoice.dueDate
                          )}
                        </span>

                      </div>

                    </div>


                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2">

                      {/* View */}
                      <button
                        type="button"
                        onClick={() =>
                          handleViewInvoice(
                            invoice
                          )
                        }
                        className="
                          w-full
                          flex
                          items-center
                          justify-center
                          gap-2
                          px-4
                          py-3
                          rounded-xl
                          bg-blue-50
                          text-blue-600
                          font-semibold
                          hover:bg-blue-100
                          transition
                        "
                      >
                        <FaEye />
                        View
                      </button>

                      {/* Record Payment */}
                      {invoice.status !== "Paid" &&
                        invoice.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenPaymentModal(
                                invoice
                              )
                            }
                            className="
                              w-full
                              flex
                              items-center
                              justify-center
                              gap-2
                              px-4
                              py-3
                              rounded-xl
                              bg-emerald-50
                              text-emerald-600
                              font-semibold
                              hover:bg-emerald-100
                              transition
                            "
                          >
                            <FaMoneyBillWave />
                            Payment
                          </button>
                        )}

                      {/* Cancel */}
                      {invoice.status !== "Paid" &&
                        invoice.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCancelInvoice(
                                invoice
                              )
                            }
                            className="
                              w-full
                              flex
                              items-center
                              justify-center
                              gap-2
                              px-4
                              py-3
                              rounded-xl
                              bg-red-50
                              text-red-600
                              font-semibold
                              hover:bg-red-100
                              transition
                            "
                          >
                            <FaTimes />
                            Cancel
                          </button>
                        )}

                    </div>

                  </div>
                )
              )}

            </div>
          )}

      </div>


      {/* =================================================
          CREATE INVOICE MODAL
      ================================================== */}

      {openCreateModal && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            bg-slate-900/50
            backdrop-blur-sm
            flex
            items-center
            justify-center
            p-4
          "
          onClick={
            handleCloseCreateModal
          }
        >

          <div
            className="
              w-full
              max-w-2xl
              max-h-[92vh]
              overflow-y-auto
              bg-white
              rounded-3xl
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* Modal Header */}

            <div
              className="
                sticky
                top-0
                z-10
                bg-white
                flex
                items-center
                justify-between
                px-6
                py-5
                border-b
                border-slate-200
              "
            >

              <div>

                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Create Invoice
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Create a new patient invoice
                </p>

              </div>

              <button
                type="button"
                onClick={
                  handleCloseCreateModal
                }
                disabled={createLoading}
                className="
                  w-10
                  h-10
                  flex
                  items-center
                  justify-center
                  rounded-xl
                  bg-slate-100
                  text-slate-500
                  hover:bg-slate-200
                  transition
                  disabled:opacity-50
                "
              >
                <FaTimes />
              </button>

            </div>


            {/* Form */}

            <form
              onSubmit={
                handleCreateInvoice
              }
              className="p-6 space-y-5"
            >

              {/* Patient */}

              <div>

                <label className="block mb-2 text-sm font-semibold text-slate-700">
                  Patient
                </label>

                <select
                  name="patient"
                  value={
                    invoiceForm.patient
                  }
                  onChange={
                    handleInvoiceChange
                  }
                  disabled={
                    patientsLoading ||
                    createLoading
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-300
                    bg-white
                    px-4
                    py-3
                    text-slate-700
                    outline-none
                    transition
                    focus:border-blue-600
                    focus:ring-4
                    focus:ring-blue-100
                    disabled:bg-slate-100
                  "
                >

                  <option value="">
                    {patientsLoading
                      ? "Loading patients..."
                      : "Select Patient"}
                  </option>

                  {patients.map(
                    (patient) => (
                      <option
                        key={
                          patient._id
                        }
                        value={
                          patient._id
                        }
                      >
                        {
                          patient.fullName
                        }
                        {patient.email
                          ? ` - ${patient.email}`
                          : ""}
                      </option>
                    )
                  )}

                </select>

              </div>


              {/* Service */}

              <div>

                <label className="block mb-2 text-sm font-semibold text-slate-700">
                  Service
                </label>

                <input
                  type="text"
                  name="service"
                  value={
                    invoiceForm.service
                  }
                  onChange={
                    handleInvoiceChange
                  }
                  placeholder="e.g. Consultation, Laboratory Test"
                  disabled={createLoading}
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-300
                    px-4
                    py-3
                    text-slate-700
                    outline-none
                    transition
                    focus:border-blue-600
                    focus:ring-4
                    focus:ring-blue-100
                    disabled:bg-slate-100
                  "
                />

              </div>


              {/* Description */}

              <div>

                <label className="block mb-2 text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={
                    invoiceForm.description
                  }
                  onChange={
                    handleInvoiceChange
                  }
                  placeholder="Add invoice details..."
                  rows="3"
                  disabled={createLoading}
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-300
                    px-4
                    py-3
                    text-slate-700
                    outline-none
                    resize-none
                    transition
                    focus:border-blue-600
                    focus:ring-4
                    focus:ring-blue-100
                    disabled:bg-slate-100
                  "
                />

              </div>


              {/* Amount + Paid Amount */}

              <div
                className="
                  grid
                  grid-cols-1
                  sm:grid-cols-2
                  gap-4
                "
              >

                {/* Amount */}

                <div>

                  <label className="block mb-2 text-sm font-semibold text-slate-700">
                    Invoice Amount
                  </label>

                  <div className="relative">

                    <span
                      className="
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-slate-500
                        font-semibold
                      "
                    >
                      ₹
                    </span>

                    <input
                      type="number"
                      name="amount"
                      min="1"
                      step="0.01"
                      value={
                        invoiceForm.amount
                      }
                      onChange={
                        handleInvoiceChange
                      }
                      placeholder="0"
                      disabled={
                        createLoading
                      }
                      className="
                        w-full
                        rounded-xl
                        border
                        border-slate-300
                        pl-9
                        pr-4
                        py-3
                        text-slate-700
                        outline-none
                        transition
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                        disabled:bg-slate-100
                      "
                    />

                  </div>

                </div>


                {/* Paid Amount */}

                <div>

                  <label className="block mb-2 text-sm font-semibold text-slate-700">
                    Paid Amount
                  </label>

                  <div className="relative">

                    <span
                      className="
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-slate-500
                        font-semibold
                      "
                    >
                      ₹
                    </span>

                    <input
                      type="number"
                      name="paidAmount"
                      min="0"
                      step="0.01"
                      value={
                        invoiceForm.paidAmount
                      }
                      onChange={
                        handleInvoiceChange
                      }
                      placeholder="0"
                      disabled={
                        createLoading
                      }
                      className="
                        w-full
                        rounded-xl
                        border
                        border-slate-300
                        pl-9
                        pr-4
                        py-3
                        text-slate-700
                        outline-none
                        transition
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                        disabled:bg-slate-100
                      "
                    />

                  </div>

                </div>

              </div>


              {/* Payment Method + Due Date */}

              <div
                className="
                  grid
                  grid-cols-1
                  sm:grid-cols-2
                  gap-4
                "
              >

                {/* Payment Method */}

                <div>

                  <label className="block mb-2 text-sm font-semibold text-slate-700">
                    Payment Method
                  </label>

                  <select
                    name="paymentMethod"
                    value={
                      invoiceForm.paymentMethod
                    }
                    onChange={
                      handleInvoiceChange
                    }
                    disabled={
                      createLoading
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      bg-white
                      px-4
                      py-3
                      text-slate-700
                      outline-none
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                      disabled:bg-slate-100
                    "
                  >

                    <option value="Cash">
                      Cash
                    </option>

                    <option value="Card">
                      Card
                    </option>

                    <option value="UPI">
                      UPI
                    </option>

                    <option value="Bank Transfer">
                      Bank Transfer
                    </option>

                    <option value="Insurance">
                      Insurance
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>


                {/* Due Date */}

                <div>

                  <label className="block mb-2 text-sm font-semibold text-slate-700">
                    Due Date
                  </label>

                  <input
                    type="date"
                    name="dueDate"
                    value={
                      invoiceForm.dueDate
                    }
                    onChange={
                      handleInvoiceChange
                    }
                    min={
                      new Date()
                        .toISOString()
                        .split("T")[0]
                    }
                    disabled={
                      createLoading
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      bg-white
                      px-4
                      py-3
                      text-slate-700
                      outline-none
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                      disabled:bg-slate-100
                    "
                  />

                </div>

              </div>


              {/* Payment Summary */}

              {invoiceForm.amount && (
                <div
                  className="
                    rounded-2xl
                    bg-slate-50
                    border
                    border-slate-200
                    p-5
                  "
                >

                  <div className="flex justify-between gap-4">

                    <span className="text-sm text-slate-500">
                      Invoice Amount
                    </span>

                    <span className="font-bold text-slate-800">
                      {formatCurrency(
                        Number(
                          invoiceForm.amount
                        )
                      )}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4 mt-3">

                    <span className="text-sm text-slate-500">
                      Paid Amount
                    </span>

                    <span className="font-semibold text-emerald-600">
                      {formatCurrency(
                        Number(
                          invoiceForm.paidAmount ||
                            0
                        )
                      )}
                    </span>

                  </div>

                  <div
                    className="
                      border-t
                      border-slate-200
                      mt-3
                      pt-3
                      flex
                      justify-between
                      gap-4
                    "
                  >

                    <span className="font-semibold text-slate-700">
                      Outstanding
                    </span>

                    <span className="font-bold text-red-600">
                      {formatCurrency(
                        Math.max(
                          0,
                          Number(
                            invoiceForm.amount
                          ) -
                            Number(
                              invoiceForm.paidAmount ||
                                0
                            )
                        )
                      )}
                    </span>

                  </div>

                </div>
              )}


              {/* Buttons */}

              <div
                className="
                  flex
                  flex-col-reverse
                  sm:flex-row
                  sm:justify-end
                  gap-3
                  pt-2
                "
              >

                <button
                  type="button"
                  onClick={
                    handleCloseCreateModal
                  }
                  disabled={
                    createLoading
                  }
                  className="
                    w-full
                    sm:w-auto
                    px-5
                    py-3
                    rounded-xl
                    border
                    border-slate-300
                    text-slate-700
                    font-semibold
                    hover:bg-slate-50
                    transition
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    createLoading
                  }
                  className="
                    w-full
                    sm:w-auto
                    px-5
                    py-3
                    rounded-xl
                    bg-blue-600
                    hover:bg-blue-700
                    text-white
                    font-semibold
                    transition
                    disabled:opacity-60
                    flex
                    items-center
                    justify-center
                    gap-2
                  "
                >

                  {createLoading ? (
                    <>
                      <span
                        className="
                          w-4
                          h-4
                          border-2
                          border-white/40
                          border-t-white
                          rounded-full
                          animate-spin
                        "
                      />

                      Creating...
                    </>
                  ) : (
                    <>
                      <FaPlus />

                      Create Invoice
                    </>
                  )}

                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* =================================================
          RECORD PAYMENT MODAL
      ================================================== */}

      {paymentInvoice && (
        <div
          className="
            fixed
            inset-0
            z-[110]
            bg-slate-900/50
            backdrop-blur-sm
            flex
            items-center
            justify-center
            p-4
          "
          onClick={handleClosePaymentModal}
        >
          <div
            className="
              w-full
              max-w-lg
              max-h-[92vh]
              overflow-y-auto
              bg-white
              rounded-3xl
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            {/* Header */}
            <div
              className="
                sticky
                top-0
                z-10
                bg-white
                flex
                items-center
                justify-between
                px-6
                py-5
                border-b
                border-slate-200
              "
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Record Payment
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {paymentInvoice.invoiceNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={handleClosePaymentModal}
                disabled={paymentLoading}
                className="
                  w-10
                  h-10
                  rounded-xl
                  bg-slate-100
                  text-slate-500
                  flex
                  items-center
                  justify-center
                  hover:bg-slate-200
                  transition
                  disabled:opacity-50
                "
              >
                <FaTimes />
              </button>
            </div>

            <form
              onSubmit={handleRecordPayment}
              className="p-6 space-y-5"
            >
              {/* Invoice Summary */}
              <div
                className="
                  rounded-2xl
                  bg-slate-50
                  border
                  border-slate-200
                  p-5
                  space-y-4
                "
              >
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">
                    Invoice Amount
                  </span>
                  <span className="font-bold text-slate-800">
                    {formatCurrency(
                      paymentInvoice.amount
                    )}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">
                    Already Paid
                  </span>
                  <span className="font-semibold text-emerald-600">
                    {formatCurrency(
                      paymentInvoice.paidAmount
                    )}
                  </span>
                </div>

                <div
                  className="
                    border-t
                    border-slate-200
                    pt-4
                    flex
                    justify-between
                    gap-4
                  "
                >
                  <span className="font-semibold text-slate-700">
                    Outstanding
                  </span>
                  <span className="font-bold text-red-600">
                    {formatCurrency(
                      Math.max(
                        0,
                        Number(paymentInvoice.amount || 0) -
                          Number(paymentInvoice.paidAmount || 0)
                      )
                    )}
                  </span>
                </div>
              </div>

              {/* Payment Amount */}
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700">
                  Payment Amount
                </label>

                <div className="relative">
                  <span
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-slate-500
                      font-semibold
                    "
                  >
                    ₹
                  </span>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={Math.max(
                      0,
                      Number(paymentInvoice.amount || 0) -
                        Number(paymentInvoice.paidAmount || 0)
                    )}
                    value={paymentAmount}
                    onChange={(e) =>
                      setPaymentAmount(
                        e.target.value
                      )
                    }
                    placeholder="Enter payment amount"
                    disabled={paymentLoading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      pl-9
                      pr-4
                      py-3
                      text-slate-700
                      outline-none
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                      disabled:bg-slate-100
                    "
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700">
                  Payment Method
                </label>

                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value
                    )
                  }
                  disabled={paymentLoading}
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-300
                    bg-white
                    px-4
                    py-3
                    text-slate-700
                    outline-none
                    transition
                    focus:border-blue-600
                    focus:ring-4
                    focus:ring-blue-100
                    disabled:bg-slate-100
                  "
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Remaining Balance */}
              {paymentAmount &&
                Number(paymentAmount) > 0 && (
                  <div
                    className="
                      rounded-2xl
                      bg-blue-50
                      border
                      border-blue-100
                      p-4
                      flex
                      justify-between
                      gap-4
                    "
                  >
                    <span className="font-semibold text-slate-700">
                      Remaining Balance
                    </span>

                    <span
                      className={`font-bold ${
                        Number(paymentAmount) >
                        Number(paymentInvoice.amount || 0) -
                          Number(paymentInvoice.paidAmount || 0)
                          ? "text-red-600"
                          : "text-blue-700"
                      }`}
                    >
                      {formatCurrency(
                        Math.max(
                          0,
                          Number(paymentInvoice.amount || 0) -
                            Number(paymentInvoice.paidAmount || 0) -
                            Number(paymentAmount)
                        )
                      )}
                    </span>
                  </div>
                )}

              {/* Buttons */}
              <div
                className="
                  flex
                  flex-col-reverse
                  sm:flex-row
                  sm:justify-end
                  gap-3
                  pt-2
                "
              >
                <button
                  type="button"
                  onClick={handleClosePaymentModal}
                  disabled={paymentLoading}
                  className="
                    w-full
                    sm:w-auto
                    px-5
                    py-3
                    rounded-xl
                    border
                    border-slate-300
                    text-slate-700
                    font-semibold
                    hover:bg-slate-50
                    transition
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="
                    w-full
                    sm:w-auto
                    px-5
                    py-3
                    rounded-xl
                    bg-emerald-600
                    hover:bg-emerald-700
                    text-white
                    font-semibold
                    transition
                    disabled:opacity-60
                    flex
                    items-center
                    justify-center
                    gap-2
                  "
                >
                  {paymentLoading ? (
                    <>
                      <span
                        className="
                          w-4
                          h-4
                          border-2
                          border-white/40
                          border-t-white
                          rounded-full
                          animate-spin
                        "
                      />
                      Recording...
                    </>
                  ) : (
                    <>
                      <FaMoneyBillWave />
                      Record Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


            {/* =================================================
          VIEW INVOICE MODAL
      ================================================== */}

      {selectedInvoice && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            bg-slate-900/50
            backdrop-blur-sm
            flex
            items-center
            justify-center
            p-4
          "
          onClick={
            handleCloseModal
          }
        >

          <div
            className="
              w-full
              max-w-2xl
              max-h-[90vh]
              overflow-y-auto
              bg-white
              rounded-3xl
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* Header */}

            <div
              className="
                flex
                items-center
                justify-between
                px-6
                py-5
                border-b
                border-slate-200
              "
            >

              <div>

                <h2 className="text-2xl font-bold text-slate-900">
                  Invoice Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {
                    selectedInvoice.invoiceNumber
                  }
                </p>

              </div>

              <button
                type="button"
                onClick={
                  handleCloseModal
                }
                className="
                  w-10
                  h-10
                  rounded-xl
                  bg-slate-100
                  text-slate-500
                  flex
                  items-center
                  justify-center
                  hover:bg-slate-200
                  transition
                "
              >
                <FaTimes />
              </button>

            </div>


            {/* Body */}

            <div className="p-6">

              {/* Patient */}

              <div
                className="
                  rounded-2xl
                  bg-blue-50
                  border
                  border-blue-100
                  p-5
                "
              >

                <div className="flex items-center gap-4">

                  <div
                    className="
                      w-14
                      h-14
                      rounded-2xl
                      bg-blue-100
                      text-blue-600
                      flex
                      items-center
                      justify-center
                      text-xl
                    "
                  >
                    <FaUserInjured />
                  </div>

                  <div>

                    <p className="text-sm text-slate-500">
                      Patient
                    </p>

                    <h3 className="text-xl font-bold text-slate-900">
                      {
                        selectedInvoice
                          .patient
                          ?.fullName ||
                        "Unknown Patient"
                      }
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      {
                        selectedInvoice
                          .patient
                          ?.email || ""
                      }
                    </p>

                  </div>

                </div>

              </div>


              {/* Invoice Information */}

              <div
                className="
                  mt-6
                  grid
                  grid-cols-1
                  sm:grid-cols-2
                  gap-4
                "
              >

                <div className="rounded-2xl border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">
                    Invoice Number
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {
                      selectedInvoice.invoiceNumber
                    }
                  </p>
                </div>


                <div className="rounded-2xl border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">
                    Service
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {
                      selectedInvoice.service
                    }
                  </p>
                </div>


                <div className="rounded-2xl border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">
                    Invoice Date
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {formatDate(
                      selectedInvoice.invoiceDate
                    )}
                  </p>
                </div>


                <div className="rounded-2xl border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">
                    Due Date
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {formatDate(
                      selectedInvoice.dueDate
                    )}
                  </p>
                </div>

              </div>


              {/* Description */}

              {selectedInvoice.description && (
                <div
                  className="
                    mt-5
                    rounded-2xl
                    border
                    border-slate-200
                    p-5
                  "
                >

                  <p className="text-xs text-slate-500">
                    Description
                  </p>

                  <p className="mt-1 text-slate-700">
                    {
                      selectedInvoice.description
                    }
                  </p>

                </div>
              )}


              {/* Amount Summary */}

              <div
                className="
                  mt-5
                  rounded-2xl
                  bg-slate-50
                  border
                  border-slate-200
                  p-5
                "
              >

                <div className="space-y-4">

                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Invoice Amount
                    </span>

                    <span className="font-bold text-slate-800">
                      {formatCurrency(
                        selectedInvoice.amount
                      )}
                    </span>
                  </div>


                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Paid Amount
                    </span>

                    <span className="font-bold text-emerald-600">
                      {formatCurrency(
                        selectedInvoice.paidAmount
                      )}
                    </span>
                  </div>


                  <div className="border-t border-slate-200 pt-4 flex justify-between gap-4">

                    <span className="font-semibold text-slate-700">
                      Outstanding
                    </span>

                    <span className="font-bold text-red-600">
                      {formatCurrency(
                        Math.max(
                          0,
                          (selectedInvoice.amount || 0) -
                            (selectedInvoice.paidAmount || 0)
                        )
                      )}
                    </span>

                  </div>

                </div>

              </div>


              {/* Payment Method */}

              <div
                className="
                  mt-5
                  rounded-2xl
                  border
                  border-slate-200
                  p-5
                "
              >

                <div className="flex items-center gap-3">

                  <div
                    className="
                      w-10
                      h-10
                      rounded-xl
                      bg-emerald-100
                      text-emerald-600
                      flex
                      items-center
                      justify-center
                    "
                  >
                    <FaCreditCard />
                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Payment Method
                    </p>

                    <p className="font-semibold text-slate-800">
                      {
                        selectedInvoice.paymentMethod ||
                        "-"
                      }
                    </p>

                  </div>

                </div>

              </div>


              {/* Status */}

              <div
                className="
                  mt-5
                  flex
                  items-center
                  justify-between
                  gap-4
                  rounded-2xl
                  border
                  border-slate-200
                  p-5
                "
              >

                <div>

                  <p className="text-sm text-slate-500">
                    Payment Status
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    Current invoice status
                  </p>

                </div>

                <span
                  className={`
                    inline-flex
                    px-4
                    py-2
                    rounded-full
                    text-sm
                    font-semibold
                    ${getStatusStyle(
                      selectedInvoice.status
                    )}
                  `}
                >
                  {
                    selectedInvoice.status
                  }
                </span>

              </div>

            </div>


            {/* Footer */}

            <div
              className="
                px-6
                py-4
                border-t
                border-slate-200
                flex
                justify-end
              "
            >

              <button
                type="button"
                onClick={
                  handleCloseModal
                }
                className="
                  px-5
                  py-2.5
                  rounded-xl
                  bg-blue-600
                  text-white
                  font-semibold
                  hover:bg-blue-700
                  transition
                "
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </DashboardLayout>
  );
}