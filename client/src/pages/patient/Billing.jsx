import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PatientNavbar from "../../components/patient/PatientNavbar";

import {
  FaCalendarCheck,
  FaClock,
  FaFileMedical,
  FaPills,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaCheckCircle,
  FaExclamationCircle,
  FaSearch,
  FaEye,
  FaArrowLeft,
} from "react-icons/fa";

import { getMyInvoices } from "../../services/billingService";

export default function Billing() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // =====================================================
  // Fetch Patient Billing
  // =====================================================

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyInvoices();

        setInvoices(response?.invoices || []);
      } catch (err) {
        console.error("Patient billing error:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("patientToken");
          localStorage.removeItem("patient");

          navigate("/patient/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Failed to load your billing information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, [navigate]);

  // =====================================================
  // Currency Formatter
  // =====================================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // =====================================================
  // Date Formatter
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
  // Statistics
  // =====================================================

  const stats = useMemo(() => {
    const totalBilled = invoices.reduce(
      (total, invoice) => total + Number(invoice.amount || 0),
      0
    );

    const totalPaid = invoices.reduce(
      (total, invoice) => total + Number(invoice.paidAmount || 0),
      0
    );

    const totalOutstanding = Math.max(
      0,
      totalBilled - totalPaid
    );

    const pending = invoices.filter(
      (invoice) => invoice.status === "Pending"
    ).length;

    const paid = invoices.filter(
      (invoice) => invoice.status === "Paid"
    ).length;

    return {
      totalInvoices: invoices.length,
      totalBilled,
      totalPaid,
      totalOutstanding,
      pending,
      paid,
    };
  }, [invoices]);

  // =====================================================
  // Filter Invoices
  // =====================================================

  const filteredInvoices = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return invoices.filter((invoice) => {
      const invoiceNumber =
        invoice.invoiceNumber?.toLowerCase() || "";

      const service =
        invoice.service?.toLowerCase() || "";

      const description =
        invoice.description?.toLowerCase() || "";

      const matchesSearch =
        invoiceNumber.includes(searchText) ||
        service.includes(searchText) ||
        description.includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        invoice.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter]);

  // =====================================================
  // Status Style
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
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-100">

      <PatientNavbar />

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="w-full px-4 sm:px-6 lg:px-8 pt-28 pb-10">

        <div className="max-w-[1600px] mx-auto">

          {/* =================================================
              BACK TO DASHBOARD
          ================================================= */}

          {/* <button
            type="button"
            onClick={() => navigate("/patient/dashboard")}
            className="
              inline-flex
              items-center
              gap-2
              mb-6
              text-blue-600
              font-semibold
              hover:text-blue-700
              transition
            "
          >
            <FaArrowLeft />
            Back to Dashboard
          </button> */}

          {/* =================================================
              HEADER
          ================================================= */}

          <section className="mb-8">

            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
              Patient Portal
            </p>

            <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800">
              My Billing
            </h1>

            <p className="mt-2 text-sm sm:text-base text-slate-500 max-w-2xl">
              View your hospital invoices, payments and outstanding amounts.
            </p>

          </section>

          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">

              <FaExclamationCircle className="mt-0.5 shrink-0" />

              <p className="text-sm font-medium">
                {error}
              </p>

            </div>
          )}

          {/* =================================================
              STATISTICS
          ================================================= */}

          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 mb-8">

            {/* Total Invoices */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Total Invoices
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {loading ? "..." : stats.totalInvoices}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Your billing records
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FaFileInvoiceDollar size={20} />
                </div>

              </div>

            </div>

            {/* Total Billed */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Total Billed
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {loading
                      ? "..."
                      : formatCurrency(stats.totalBilled)}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Total invoice amount
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
                  <FaMoneyBillWave size={20} />
                </div>

              </div>

            </div>

            {/* Total Paid */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Total Paid
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {loading
                      ? "..."
                      : formatCurrency(stats.totalPaid)}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Payments completed
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FaCheckCircle size={20} />
                </div>

              </div>

            </div>

            {/* Outstanding */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Outstanding
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {loading
                      ? "..."
                      : formatCurrency(stats.totalOutstanding)}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Amount remaining
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <FaExclamationCircle size={20} />
                </div>

              </div>

            </div>

          </section>

          {/* =================================================
              SEARCH
          ================================================= */}

          <div className="mb-5">

            <div className="relative w-full">

              <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search invoice or service..."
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
          ================================================= */}

          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">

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
                  setStatusFilter(status)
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
              LOADING
          ================================================= */}

          {loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-16 flex justify-center items-center">

              <div className="w-10 h-10 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />

            </div>
          )}

          {/* =================================================
              EMPTY
          ================================================= */}

          {!loading &&
            !error &&
            filteredInvoices.length === 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">

                <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center text-2xl">
                  <FaFileInvoiceDollar />
                </div>

                <h2 className="mt-5 text-xl font-bold text-slate-800">
                  No invoices found
                </h2>

                <p className="mt-2 text-slate-500">
                  {invoices.length === 0
                    ? "You don't have any billing records yet."
                    : "No invoices match your search or filter."}
                </p>

              </div>
            )}

          {/* =================================================
              DESKTOP TABLE
          ================================================= */}

          {!loading &&
            filteredInvoices.length > 0 && (
              <div className="hidden lg:block bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

                <div className="overflow-x-auto">

                  <table className="w-full">

                    <thead>

                      <tr className="bg-slate-50 border-b border-slate-200">

                        <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                          Invoice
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

                      {filteredInvoices.map((invoice) => {

                        const outstanding =
                          Math.max(
                            0,
                            Number(invoice.amount || 0) -
                              Number(invoice.paidAmount || 0)
                          );

                        return (
                          <tr
                            key={invoice._id}
                            className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition"
                          >

                            <td className="px-6 py-5">

                              <div className="flex items-center gap-3">

                                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                                  <FaFileInvoiceDollar />
                                </div>

                                <div>

                                  <p className="font-semibold text-slate-800">
                                    {invoice.invoiceNumber}
                                  </p>

                                  <p className="text-xs text-slate-500">
                                    {formatDate(invoice.invoiceDate)}
                                  </p>

                                </div>

                              </div>

                            </td>

                            <td className="px-6 py-5">

                              <p className="font-medium text-slate-700">
                                {invoice.service}
                              </p>

                              {invoice.description && (
                                <p className="text-xs text-slate-500 mt-1">
                                  {invoice.description}
                                </p>
                              )}

                            </td>

                            <td className="px-6 py-5">

                              <p className="font-bold text-slate-800">
                                {formatCurrency(invoice.amount)}
                              </p>

                              <p className="text-xs text-slate-500 mt-1">
                                Outstanding:{" "}
                                {formatCurrency(outstanding)}
                              </p>

                            </td>

                            <td className="px-6 py-5">

                              <div className="flex items-center gap-2">

                                <FaCalendarCheck className="text-blue-500" />

                                <span className="text-slate-700">
                                  {formatDate(invoice.dueDate)}
                                </span>

                              </div>

                            </td>

                            <td className="px-6 py-5">

                              <span
                                className={`
                                  inline-flex
                                  px-3
                                  py-1.5
                                  rounded-full
                                  text-xs
                                  font-semibold
                                  ${getStatusStyle(invoice.status)}
                                `}
                              >
                                {invoice.status}
                              </span>

                            </td>

                            <td className="px-6 py-5 text-right">

                              <Link
                                to={`/patient/billing/${invoice._id}`}
                                className="
                                  inline-flex
                                  items-center
                                  justify-center
                                  gap-2
                                  px-4
                                  py-2.5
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
                              </Link>

                            </td>

                          </tr>
                        );
                      })}

                    </tbody>

                  </table>

                </div>

              </div>
            )}

          {/* =================================================
              MOBILE CARDS
          ================================================= */}

          {!loading &&
            filteredInvoices.length > 0 && (
              <div className="lg:hidden space-y-4">

                {filteredInvoices.map((invoice) => {

                  const outstanding =
                    Math.max(
                      0,
                      Number(invoice.amount || 0) -
                        Number(invoice.paidAmount || 0)
                    );

                  return (
                    <div
                      key={invoice._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div className="flex items-center gap-3">

                          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                            <FaFileInvoiceDollar />
                          </div>

                          <div>

                            <h3 className="font-bold text-slate-800">
                              {invoice.invoiceNumber}
                            </h3>

                            <p className="text-sm text-slate-500">
                              {formatDate(invoice.invoiceDate)}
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
                            ${getStatusStyle(invoice.status)}
                          `}
                        >
                          {invoice.status}
                        </span>

                      </div>

                      <div className="mt-5 space-y-3">

                        <div className="flex items-center justify-between gap-4">

                          <span className="text-sm text-slate-500">
                            Service
                          </span>

                          <span className="text-sm font-semibold text-slate-700 text-right">
                            {invoice.service}
                          </span>

                        </div>

                        <div className="flex items-center justify-between gap-4">

                          <span className="text-sm text-slate-500">
                            Amount
                          </span>

                          <span className="text-sm font-bold text-slate-800">
                            {formatCurrency(invoice.amount)}
                          </span>

                        </div>

                        <div className="flex items-center justify-between gap-4">

                          <span className="text-sm text-slate-500">
                            Paid
                          </span>

                          <span className="text-sm font-semibold text-emerald-600">
                            {formatCurrency(invoice.paidAmount)}
                          </span>

                        </div>

                        <div className="flex items-center justify-between gap-4">

                          <span className="text-sm text-slate-500">
                            Outstanding
                          </span>

                          <span className="text-sm font-semibold text-red-600">
                            {formatCurrency(outstanding)}
                          </span>

                        </div>

                        <div className="flex items-center justify-between gap-4">

                          <span className="text-sm text-slate-500">
                            Due Date
                          </span>

                          <span className="text-sm font-semibold text-slate-700">
                            {formatDate(invoice.dueDate)}
                          </span>

                        </div>

                      </div>

                      <Link
                        to={`/patient/billing/${invoice._id}`}
                        className="
                          mt-5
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
                        View Invoice
                      </Link>

                    </div>
                  );
                })}

              </div>
            )}

        </div>

      </main>

    </div>
  );
}