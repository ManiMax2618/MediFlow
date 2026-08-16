import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
  FaArrowLeft,
  FaCalendarCheck,
  FaHospital,
  FaUserMd,
  FaClock,
  FaClipboardList,
  FaTimesCircle,
  FaCheckCircle,
  FaHourglassHalf,
  FaBan,
  FaInfoCircle,
} from "react-icons/fa";

import {
  getAppointmentById,
  cancelAppointment,
} from "../../services/appointmentService";

export default function AppointmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] =
    useState(false);

  // =====================================================
  // Fetch Appointment
  // =====================================================

  const fetchAppointment = async () => {
    try {
      setLoading(true);

      const response =
        await getAppointmentById(id);

      setAppointment(response.appointment);
    } catch (error) {
      console.error(
        "Fetch appointment details error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to load appointment"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  // =====================================================
  // Cancel Appointment
  // =====================================================

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancelLoading(true);

      const response =
        await cancelAppointment(id);

      toast.success(
        response.message ||
          "Appointment cancelled successfully"
      );

      await fetchAppointment();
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
      setCancelLoading(false);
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
            "bg-emerald-100 text-emerald-700 border-emerald-200",
          icon: <FaCheckCircle />,
        };

      case "Completed":
        return {
          className:
            "bg-blue-100 text-blue-700 border-blue-200",
          icon: <FaCheckCircle />,
        };

      case "Cancelled":
        return {
          className:
            "bg-red-100 text-red-700 border-red-200",
          icon: <FaBan />,
        };

      case "Pending":
      default:
        return {
          className:
            "bg-orange-100 text-orange-700 border-orange-200",
          icon: <FaHourglassHalf />,
        };
    }
  };

  // =====================================================
  // Date Formatting
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatBookedDate = (date) => {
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
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">

        <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200">

          <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">

            <div className="h-20 flex items-center">

              <Link
                to="/patient/dashboard"
                className="flex items-center gap-3"
              >
                <div
                  className="
                    w-11
                    h-11
                    rounded-xl
                    bg-blue-600
                    text-white
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FaHospital />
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

            </div>

          </div>

        </header>

        <main className="pt-32 flex justify-center">

          <div className="text-center">

            <div
              className="
                w-10
                h-10
                mx-auto
                rounded-full
                border-4
                border-blue-100
                border-t-blue-600
                animate-spin
              "
            />

            <p className="mt-4 text-slate-500">
              Loading appointment...
            </p>

          </div>

        </main>

      </div>
    );
  }

  // =====================================================
  // Appointment Not Found
  // =====================================================

  if (!appointment) {
    return (
      <div className="min-h-screen bg-slate-50">

        <main className="max-w-3xl mx-auto px-5 pt-32">

          <div
            className="
              bg-white
              rounded-3xl
              border
              border-slate-200
              shadow-sm
              p-10
              text-center
            "
          >

            <FaInfoCircle className="mx-auto text-4xl text-red-500" />

            <h1 className="mt-5 text-2xl font-bold text-slate-800">
              Appointment Not Found
            </h1>

            <p className="mt-2 text-slate-500">
              We couldn't find this appointment.
            </p>

            <Link
              to="/patient/appointments"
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
              "
            >
              <FaArrowLeft />
              Back to Appointments
            </Link>

          </div>

        </main>

      </div>
    );
  }

  const statusConfig =
    getStatusConfig(appointment.status);

  const canCancel =
    appointment.status !== "Cancelled" &&
    appointment.status !== "Completed";

  // =====================================================
  // Main UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================================
          Navbar
      ================================================= */}

      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200">

        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            <Link
              to="/patient/dashboard"
              className="flex items-center gap-3"
            >

              <div
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-blue-600
                  text-white
                  flex
                  items-center
                  justify-center
                  text-lg
                "
              >
                <FaHospital />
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

            <Link
              to="/patient/dashboard"
              className="
                flex
                items-center
                gap-2
                text-blue-600
                font-semibold
                hover:text-blue-700
                transition
              "
            >
              <FaArrowLeft />

              <span className="hidden sm:inline">
                Dashboard
              </span>
            </Link>

          </div>

        </div>

      </header>

      {/* =================================================
          Main Content
      ================================================= */}

      <main className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-12">

        {/* Back */}

        <Link
          to="/patient/appointments"
          className="
            inline-flex
            items-center
            gap-2
            text-blue-600
            font-semibold
            hover:text-blue-700
            transition
          "
        >
          <FaArrowLeft />
          Back to Appointments
        </Link>

        {/* Heading */}

        <div className="mt-8">

          <p className="text-blue-600 font-semibold uppercase tracking-wide">
            Patient Portal
          </p>

          <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>

              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                Appointment Details
              </h1>

              <p className="mt-2 text-slate-600">
                View your complete appointment information.
              </p>

            </div>

            <span
              className={`
                self-start
                inline-flex
                items-center
                gap-2
                px-4
                py-2
                rounded-full
                border
                font-semibold
                ${statusConfig.className}
              `}
            >
              {statusConfig.icon}
              {appointment.status}
            </span>

          </div>

        </div>

        {/* =================================================
            Doctor Card
        ================================================= */}

        <div
          className="
            mt-8
            bg-gradient-to-r
            from-blue-600
            to-blue-500
            rounded-3xl
            text-white
            p-6
            sm:p-8
            shadow-sm
          "
        >

          <div className="flex items-center gap-5">

            <div
              className="
                w-16
                h-16
                rounded-2xl
                bg-white/20
                flex
                items-center
                justify-center
                text-3xl
                shrink-0
              "
            >
              <FaUserMd />
            </div>

            <div>

              <p className="text-blue-100 text-sm font-semibold uppercase tracking-wide">
                Doctor
              </p>

              <h2 className="mt-1 text-2xl font-bold">
                {appointment.doctor}
              </h2>

              <p className="mt-1 text-blue-100">
                {appointment.department}
              </p>

            </div>

          </div>

        </div>

        {/* =================================================
            Appointment Information
        ================================================= */}

        <div
          className="
            mt-6
            bg-white
            rounded-3xl
            border
            border-slate-200
            shadow-sm
            p-6
            sm:p-8
          "
        >

          <h2 className="text-xl font-bold text-slate-800">
            Appointment Information
          </h2>

          <div
            className="
              mt-6
              grid
              grid-cols-1
              sm:grid-cols-2
              gap-5
            "
          >

            {/* Date */}

            <div
              className="
                rounded-2xl
                bg-slate-50
                p-5
              "
            >

              <div className="flex items-start gap-4">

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
                    shrink-0
                  "
                >
                  <FaCalendarCheck />
                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    Appointment Date
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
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
                p-5
              "
            >

              <div className="flex items-start gap-4">

                <div
                  className="
                    w-11
                    h-11
                    rounded-xl
                    bg-orange-100
                    text-orange-600
                    flex
                    items-center
                    justify-center
                    shrink-0
                  "
                >
                  <FaClock />
                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    Appointment Time
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {appointment.time}
                  </p>

                </div>

              </div>

            </div>

            {/* Department */}

            <div
              className="
                rounded-2xl
                bg-slate-50
                p-5
              "
            >

              <div className="flex items-start gap-4">

                <div
                  className="
                    w-11
                    h-11
                    rounded-xl
                    bg-emerald-100
                    text-emerald-600
                    flex
                    items-center
                    justify-center
                    shrink-0
                  "
                >
                  <FaHospital />
                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    Department
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {appointment.department}
                  </p>

                </div>

              </div>

            </div>

            {/* Booking Date */}

            <div
              className="
                rounded-2xl
                bg-slate-50
                p-5
              "
            >

              <div className="flex items-start gap-4">

                <div
                  className="
                    w-11
                    h-11
                    rounded-xl
                    bg-purple-100
                    text-purple-600
                    flex
                    items-center
                    justify-center
                    shrink-0
                  "
                >
                  <FaClipboardList />
                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    Booked On
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {formatBookedDate(
                      appointment.createdAt
                    )}
                  </p>

                </div>

              </div>

            </div>

          </div>

          {/* Reason */}

          <div
            className="
              mt-5
              rounded-2xl
              bg-slate-50
              p-5
            "
          >

            <div className="flex items-start gap-4">

              <div
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-indigo-100
                  text-indigo-600
                  flex
                  items-center
                  justify-center
                  shrink-0
                "
              >
                <FaClipboardList />
              </div>

              <div className="min-w-0">

                <p className="text-sm text-slate-500">
                  Reason for Visit
                </p>

                <p className="mt-1 font-semibold text-slate-800 break-words">
                  {appointment.reason}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            Actions
        ================================================= */}

        <div
          className="
            mt-6
            bg-white
            rounded-3xl
            border
            border-slate-200
            shadow-sm
            p-6
            sm:p-8
          "
        >

          <h2 className="text-xl font-bold text-slate-800">
            Appointment Actions
          </h2>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">

            <Link
              to="/patient/appointments"
              className="
                flex-1
                inline-flex
                items-center
                justify-center
                gap-2
                px-5
                py-3
                rounded-xl
                border
                border-slate-200
                bg-white
                hover:bg-slate-50
                text-slate-700
                font-semibold
                transition
              "
            >
              <FaArrowLeft />
              Back to Appointments
            </Link>

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelLoading}
                className="
                  flex-1
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  px-5
                  py-3
                  rounded-xl
                  bg-red-500
                  hover:bg-red-600
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  text-white
                  font-semibold
                  transition
                "
              >
                <FaTimesCircle />

                {cancelLoading
                  ? "Cancelling..."
                  : "Cancel Appointment"}
              </button>
            )}

          </div>

          {/* Completed */}

          {appointment.status ===
            "Completed" && (
            <div
              className="
                mt-5
                flex
                items-center
                gap-3
                rounded-xl
                bg-blue-50
                border
                border-blue-100
                p-4
                text-blue-700
              "
            >
              <FaCheckCircle />

              <p className="font-medium">
                This appointment has been completed.
              </p>
            </div>
          )}

          {/* Cancelled */}

          {appointment.status ===
            "Cancelled" && (
            <div
              className="
                mt-5
                flex
                items-center
                gap-3
                rounded-xl
                bg-red-50
                border
                border-red-100
                p-4
                text-red-700
              "
            >
              <FaBan />

              <p className="font-medium">
                This appointment has been cancelled.
              </p>
            </div>
          )}

        </div>

      </main>

    </div>
  );
}