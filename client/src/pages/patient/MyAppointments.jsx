import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
  FaArrowLeft,
  FaCalendarCheck,
  FaHospital,
  FaUserMd,
  FaClock,
  FaTimesCircle,
  FaCheckCircle,
  FaHourglassHalf,
  FaBan,
  FaClipboardList,
  FaPlus,
} from "react-icons/fa";

import {
  getMyAppointments,
  cancelAppointment,
} from "../../services/appointmentService";
import PatientNavbar from "../../components/patient/PatientNavbar";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");

  // =====================================================
  // Fetch Appointments
  // =====================================================

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await getMyAppointments();

      setAppointments(response.appointments || []);
    } catch (error) {
      console.error(
        "Fetch patient appointments error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to load appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // =====================================================
  // Cancel Appointment
  // =====================================================

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancelLoading(id);

      const response = await cancelAppointment(id);

      toast.success(
        response.message ||
          "Appointment cancelled successfully"
      );

      await fetchAppointments();
    } catch (error) {
      console.error(
        "Cancel appointment error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to cancel appointment"
      );
    } finally {
      setCancelLoading(null);
    }
  };

  // =====================================================
  // Status Configuration
  // =====================================================

  const getStatusConfig = (status) => {
    switch (status) {
      case "Confirmed":
        return {
          className:
            "bg-emerald-100 text-emerald-700 border border-emerald-200",
          icon: <FaCheckCircle />,
        };

      case "Completed":
        return {
          className:
            "bg-blue-100 text-blue-700 border border-blue-200",
          icon: <FaCheckCircle />,
        };

      case "Cancelled":
        return {
          className:
            "bg-red-100 text-red-700 border border-red-200",
          icon: <FaBan />,
        };

      case "Pending":
      default:
        return {
          className:
            "bg-orange-100 text-orange-700 border border-orange-200",
          icon: <FaHourglassHalf />,
        };
    }
  };

  // =====================================================
  // Statistics
  // =====================================================

  const statistics = useMemo(() => {
    return {
      total: appointments.length,

      pending: appointments.filter(
        (appointment) =>
          appointment.status === "Pending"
      ).length,

      confirmed: appointments.filter(
        (appointment) =>
          appointment.status === "Confirmed"
      ).length,

      completed: appointments.filter(
        (appointment) =>
          appointment.status === "Completed"
      ).length,

      cancelled: appointments.filter(
        (appointment) =>
          appointment.status === "Cancelled"
      ).length,
    };
  }, [appointments]);

  // =====================================================
  // Filter Appointments
  // =====================================================

  const filteredAppointments = useMemo(() => {
    if (activeFilter === "All") {
      return appointments;
    }

    return appointments.filter(
      (appointment) =>
        appointment.status === activeFilter
    );
  }, [appointments, activeFilter]);

  // =====================================================
  // Date Formatting
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =====================================================
          Navbar
      ===================================================== */}

      <PatientNavbar showBackToDashboard={true} />

      {/* =====================================================
          Main
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-10">

        {/* =====================================================
            Page Header
        ===================================================== */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">

          <div>
            <p className="text-blue-600 font-semibold uppercase tracking-wide">
              Patient Portal
            </p>

            <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900">
              My Appointments
            </h1>

            <p className="mt-3 text-slate-600">
              View and manage your scheduled
              healthcare appointments.
            </p>
          </div>

          <Link
            to="/patient/book-appointment"
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              px-5
              py-3
              rounded-xl
              bg-blue-600
              hover:bg-blue-700
              text-white
              font-semibold
              transition
              shadow-sm
            "
          >
            <FaPlus />
            Book Appointment
          </Link>

        </div>

        {/* =====================================================
            Statistics
        ===================================================== */}

        {!loading && (
          <div
            className="
              mt-8
              grid
              grid-cols-2
              lg:grid-cols-5
              gap-4
            "
          >

            {/* Total */}

            <button
              onClick={() => setActiveFilter("All")}
              className={`
                text-left
                bg-white
                rounded-2xl
                border
                p-5
                transition
                ${
                  activeFilter === "All"
                    ? "border-blue-500 ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-blue-300"
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Total
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {statistics.total}
                  </p>
                </div>

                <FaClipboardList className="text-blue-600 text-xl" />
              </div>
            </button>

            {/* Pending */}

            <button
              onClick={() => setActiveFilter("Pending")}
              className={`
                text-left
                bg-white
                rounded-2xl
                border
                p-5
                transition
                ${
                  activeFilter === "Pending"
                    ? "border-orange-500 ring-2 ring-orange-100"
                    : "border-slate-200 hover:border-orange-300"
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Pending
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {statistics.pending}
                  </p>
                </div>

                <FaHourglassHalf className="text-orange-500 text-xl" />
              </div>
            </button>

            {/* Confirmed */}

            <button
              onClick={() =>
                setActiveFilter("Confirmed")
              }
              className={`
                text-left
                bg-white
                rounded-2xl
                border
                p-5
                transition
                ${
                  activeFilter === "Confirmed"
                    ? "border-emerald-500 ring-2 ring-emerald-100"
                    : "border-slate-200 hover:border-emerald-300"
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Confirmed
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {statistics.confirmed}
                  </p>
                </div>

                <FaCheckCircle className="text-emerald-500 text-xl" />
              </div>
            </button>

            {/* Completed */}

            <button
              onClick={() =>
                setActiveFilter("Completed")
              }
              className={`
                text-left
                bg-white
                rounded-2xl
                border
                p-5
                transition
                ${
                  activeFilter === "Completed"
                    ? "border-blue-500 ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-blue-300"
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Completed
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {statistics.completed}
                  </p>
                </div>

                <FaCheckCircle className="text-blue-600 text-xl" />
              </div>
            </button>

            {/* Cancelled */}

            <button
              onClick={() =>
                setActiveFilter("Cancelled")
              }
              className={`
                text-left
                bg-white
                rounded-2xl
                border
                p-5
                transition
                ${
                  activeFilter === "Cancelled"
                    ? "border-red-500 ring-2 ring-red-100"
                    : "border-slate-200 hover:border-red-300"
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Cancelled
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {statistics.cancelled}
                  </p>
                </div>

                <FaBan className="text-red-500 text-xl" />
              </div>
            </button>

          </div>
        )}

        {/* =====================================================
            Loading
        ===================================================== */}

        {loading && (
          <div className="mt-12 flex flex-col items-center justify-center">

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

            <p className="mt-4 text-slate-500">
              Loading appointments...
            </p>

          </div>
        )}

        {/* =====================================================
            Empty State
        ===================================================== */}

        {!loading &&
          appointments.length === 0 && (
            <div
              className="
                mt-10
                bg-white
                rounded-3xl
                border
                border-slate-200
                shadow-sm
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
                <FaCalendarCheck />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                No appointments yet
              </h2>

              <p className="mt-2 text-slate-500">
                You haven't booked any appointments yet.
              </p>

              <Link
                to="/patient/book-appointment"
                className="
                  inline-flex
                  items-center
                  gap-2
                  mt-6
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
                <FaCalendarCheck />
                Book Your First Appointment
              </Link>

            </div>
          )}

        {/* =====================================================
            Filter Empty State
        ===================================================== */}

        {!loading &&
          appointments.length > 0 &&
          filteredAppointments.length === 0 && (
            <div
              className="
                mt-10
                bg-white
                rounded-3xl
                border
                border-slate-200
                p-10
                text-center
              "
            >
              <FaClipboardList className="mx-auto text-4xl text-slate-300" />

              <h2 className="mt-4 text-xl font-bold text-slate-700">
                No {activeFilter.toLowerCase()} appointments
              </h2>

              <p className="mt-2 text-slate-500">
                There are no appointments with this status.
              </p>
            </div>
          )}

        {/* =====================================================
            Appointment Cards
        ===================================================== */}

        {!loading &&
          filteredAppointments.length > 0 && (
            <div className="mt-10 space-y-6">

              {filteredAppointments.map(
                (appointment) => {
                  const statusConfig =
                    getStatusConfig(
                      appointment.status
                    );

                  const canCancel =
                    appointment.status !==
                      "Cancelled" &&
                    appointment.status !==
                      "Completed";

                  return (
                    <div
                      key={appointment._id}
                      className="
                        bg-white
                        rounded-3xl
                        border
                        border-slate-200
                        shadow-sm
                        overflow-hidden
                        hover:shadow-md
                        transition
                      "
                    >

                      {/* =================================================
                          Card Header
                      ================================================= */}

                      <div className="p-5 sm:p-6">

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">

                          {/* Doctor */}

                          <div className="flex items-center gap-4">

                            <div
                              className="
                                w-14
                                h-14
                                rounded-2xl
                                bg-emerald-100
                                text-emerald-600
                                flex
                                items-center
                                justify-center
                                text-2xl
                                shrink-0
                              "
                            >
                              <FaUserMd />
                            </div>

                            <div>
                              <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide">
                                Appointment
                              </p>

                              <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-800">
                                {appointment.doctor}
                              </h2>

                              <p className="text-slate-500">
                                {appointment.department}
                              </p>
                            </div>

                          </div>

                          {/* Status */}

                          <span
                            className={`
                              self-start
                              inline-flex
                              items-center
                              gap-2
                              px-3
                              py-1.5
                              rounded-full
                              text-sm
                              font-semibold
                              ${statusConfig.className}
                            `}
                          >
                            {statusConfig.icon}
                            {appointment.status}
                          </span>

                        </div>

                        {/* =================================================
                            Details
                        ================================================= */}

                        <div
                          className="
                            mt-7
                            grid
                            grid-cols-1
                            sm:grid-cols-2
                            lg:grid-cols-3
                            gap-4
                          "
                        >

                          {/* Date */}

                          <div
                            className="
                              rounded-2xl
                              bg-slate-50
                              p-4
                            "
                          >
                            <div className="flex items-center gap-3">

                              <FaCalendarCheck className="text-blue-600" />

                              <div>
                                <p className="text-xs text-slate-500">
                                  Date
                                </p>

                                <p className="mt-1 font-semibold text-slate-700">
                                  {formatDate(
                                    appointment.date
                                  )}
                                </p>
                              </div>

                            </div>
                          </div>

                          {/* Time */}

                          <div
                            className="
                              rounded-2xl
                              bg-slate-50
                              p-4
                            "
                          >
                            <div className="flex items-center gap-3">

                              <FaClock className="text-orange-500" />

                              <div>
                                <p className="text-xs text-slate-500">
                                  Time
                                </p>

                                <p className="mt-1 font-semibold text-slate-700">
                                  {appointment.time}
                                </p>
                              </div>

                            </div>
                          </div>

                          {/* Reason */}

                          <div
                            className="
                              rounded-2xl
                              bg-slate-50
                              p-4
                              sm:col-span-2
                              lg:col-span-1
                            "
                          >
                            <div className="flex items-start gap-3">

                              <FaClipboardList className="text-purple-600 mt-1" />

                              <div>
                                <p className="text-xs text-slate-500">
                                  Reason for Visit
                                </p>

                                <p className="mt-1 font-semibold text-slate-700 break-words">
                                  {appointment.reason}
                                </p>
                              </div>

                            </div>
                          </div>

                        </div>

                      </div>

                      {/* =================================================
                          Footer
                      ================================================= */}

                      <div
                        className="
                          border-t
                          border-slate-100
                          px-5
                          sm:px-6
                          py-4
                          flex
                          flex-col
                          sm:flex-row
                          sm:items-center
                          sm:justify-between
                          gap-3
                        "
                      >

                        <Link
                          to={`/patient/appointments/${appointment._id}`}
                          className="
                            text-blue-600
                            hover:text-blue-700
                            font-semibold
                            text-sm
                          "
                        >
                          View appointment details →
                        </Link>

                        {canCancel && (
                          <button
                            onClick={() =>
                              handleCancel(
                                appointment._id
                              )
                            }
                            disabled={
                              cancelLoading ===
                              appointment._id
                            }
                            className="
                              inline-flex
                              items-center
                              justify-center
                              gap-2
                              px-4
                              py-2.5
                              rounded-xl
                              border
                              border-red-200
                              text-red-600
                              hover:bg-red-50
                              disabled:opacity-50
                              disabled:cursor-not-allowed
                              font-semibold
                              text-sm
                              transition
                            "
                          >
                            <FaTimesCircle />

                            {cancelLoading ===
                            appointment._id
                              ? "Cancelling..."
                              : "Cancel Appointment"}
                          </button>
                        )}

                        {appointment.status ===
                          "Completed" && (
                          <span className="text-sm text-blue-600 font-semibold">
                            Appointment completed
                          </span>
                        )}

                        {appointment.status ===
                          "Cancelled" && (
                          <span className="text-sm text-red-500 font-semibold">
                            Appointment cancelled
                          </span>
                        )}

                      </div>

                    </div>
                  );
                }
              )}

            </div>
          )}

      </main>

    </div>
  );
}