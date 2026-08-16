import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaHospital,
  FaSignOutAlt,
  FaUserMd,
  FaCalendarAlt,
  FaUsers,
  FaClock,
  FaExclamationCircle,
  FaArrowRight,
} from "react-icons/fa";

import { toast } from "react-hot-toast";

import {
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
} from "../../services/doctorService";

export default function DoctorDashboard() {
  const navigate = useNavigate();

  // =====================================================
  // State
  // =====================================================

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // Doctor Information
  // =====================================================

  const doctor = JSON.parse(
    localStorage.getItem("doctor") || "{}"
  );

  // =====================================================
  // Fetch Doctor Appointments
  // =====================================================

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDoctorAppointments();

        setAppointments(response.appointments || []);
      } catch (error) {
        console.error(
          "Fetch doctor appointments error:",
          error
        );

        if (error.response?.status === 401) {
          localStorage.removeItem("doctorToken");
          localStorage.removeItem("doctor");

          navigate("/doctor/login", {
            replace: true,
          });

          return;
        }

        const message =
          error.response?.data?.message ||
          "Failed to load appointments";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [navigate]);

  // =====================================================
  // Date Helper
  // =====================================================

  const isSameDay = (dateValue, targetDate) => {
    const date = new Date(dateValue);

    return (
      date.getFullYear() === targetDate.getFullYear() &&
      date.getMonth() === targetDate.getMonth() &&
      date.getDate() === targetDate.getDate()
    );
  };

  // =====================================================
  // Today's Appointments
  // =====================================================

  const todaysAppointments = useMemo(() => {
    const today = new Date();

    return appointments.filter(
      (appointment) =>
        appointment.status !== "Cancelled" &&
        isSameDay(appointment.date, today)
    );
  }, [appointments]);

  // =====================================================
  // Unique Patients
  // =====================================================

  const uniquePatients = useMemo(() => {
    const patientIds = new Set();

    appointments.forEach((appointment) => {
      if (
        appointment.status !== "Cancelled" &&
        appointment.patient?._id
      ) {
        patientIds.add(appointment.patient._id);
      }
    });

    return patientIds.size;
  }, [appointments]);

  // =====================================================
  // Active Appointments
  // =====================================================

  const activeAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        appointment.status !== "Cancelled"
    );
  }, [appointments]);

  // =====================================================
  // Update Appointment Status
  // =====================================================

  const handleStatusUpdate = async (
    appointmentId,
    status
  ) => {
    try {
      await updateDoctorAppointmentStatus(
        appointmentId,
        status
      );

      setAppointments((previousAppointments) =>
        previousAppointments.map(
          (appointment) =>
            appointment._id === appointmentId
              ? {
                  ...appointment,
                  status,
                }
              : appointment
        )
      );

      if (status === "Confirmed") {
        toast.success(
          "Appointment confirmed successfully"
        );
      } else if (status === "Completed") {
        toast.success(
          "Appointment completed successfully"
        );
      } else if (status === "Cancelled") {
        toast.success(
          "Appointment cancelled successfully"
        );
      }
    } catch (error) {
      console.error(
        "Update appointment status error:",
        error
      );

      const message =
        error.response?.data?.message ||
        "Failed to update appointment status";

      toast.error(message);
    }
  };

  // =====================================================
  // Format Date
  // =====================================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";

    return new Date(dateValue).toLocaleDateString(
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

  const getStatusClass = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-emerald-100 text-emerald-700";

      case "Completed":
        return "bg-blue-100 text-blue-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  // =====================================================
  // Main UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =====================================================
          Fixed Doctor Navbar
      ===================================================== */}

      <header
        className="
          fixed
          top-0
          left-0
          right-0
          z-50
          bg-white
          border-b
          border-slate-200
        "
      >
        <div className="w-full px-4 sm:px-6 lg:px-8">

          <div className="min-h-20 py-3 flex items-center justify-between gap-4">

            {/* =================================================
                Logo
            ================================================= */}

            <div
              onClick={() =>
                navigate("/doctor/dashboard")
              }
              className="
                flex
                items-center
                gap-3
                shrink-0
                cursor-pointer
              "
            >
              <div
                className="
                  w-11
                  h-11
                  sm:w-12
                  sm:h-12
                  rounded-xl
                  bg-blue-600
                  text-white
                  flex
                  items-center
                  justify-center
                  shadow-sm
                "
              >
                <FaHospital className="text-lg sm:text-xl" />
              </div>

              <div>
                <h1
                  className="
                    text-xl
                    sm:text-2xl
                    font-bold
                    text-slate-800
                  "
                >
                  MediFlow
                </h1>

                <p className="text-xs sm:text-sm text-slate-500">
                  Doctor Portal
                </p>
              </div>
            </div>

            {/* =================================================
                Desktop Doctor Information
            ================================================= */}

            <div className="hidden md:flex items-center gap-4">

              <div className="text-right">
                <p className="text-sm font-semibold text-slate-800">
                  {doctor.name || "Doctor"}
                </p>

                <p className="text-xs text-slate-500">
                  {doctor.specialization ||
                    "Medical Professional"}
                </p>
              </div>

              {/* =================================================
                  DOCTOR PROFILE BUTTON
                  This now navigates to /doctor/profile
              ================================================= */}

              <button
                type="button"
                onClick={() =>
                  navigate("/doctor/profile")
                }
                className="
                  w-11
                  h-11
                  rounded-full
                  bg-blue-100
                  text-blue-600
                  flex
                  items-center
                  justify-center
                  hover:bg-blue-200
                  transition
                  cursor-pointer
                "
                aria-label="Doctor Profile"
                title="Doctor Profile"
              >
                <FaUserMd />
              </button>

              {/* =================================================
                  Logout
              ================================================= */}

              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(
                    "doctorToken"
                  );

                  localStorage.removeItem("doctor");

                  navigate("/doctor/login", {
                    replace: true,
                  });
                }}
                className="
                  flex
                  items-center
                  gap-2
                  px-3
                  py-2
                  rounded-lg
                  text-slate-500
                  hover:text-red-500
                  hover:bg-red-50
                  transition
                "
              >
                <FaSignOutAlt />

                <span>Logout</span>
              </button>
            </div>

            {/* =================================================
                Mobile
            ================================================= */}

            <div className="flex md:hidden items-center gap-2">

              {/* Doctor Profile */}

              <button
                type="button"
                onClick={() =>
                  navigate("/doctor/profile")
                }
                className="
                  w-10
                  h-10
                  rounded-full
                  bg-blue-100
                  text-blue-600
                  flex
                  items-center
                  justify-center
                  hover:bg-blue-200
                  transition
                  cursor-pointer
                "
                aria-label="Doctor Profile"
                title="Doctor Profile"
              >
                <FaUserMd />
              </button>

              {/* Logout */}

              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(
                    "doctorToken"
                  );

                  localStorage.removeItem("doctor");

                  navigate("/doctor/login", {
                    replace: true,
                  });
                }}
                className="
                  w-10
                  h-10
                  rounded-full
                  bg-red-50
                  text-red-500
                  flex
                  items-center
                  justify-center
                "
                aria-label="Logout"
                title="Logout"
              >
                <FaSignOutAlt />
              </button>

            </div>

          </div>
        </div>
      </header>

      {/* =====================================================
          Main
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10">

        {/* =====================================================
            Welcome Section
        ===================================================== */}

        <div
          className="
            flex
            flex-col
            lg:flex-row
            lg:items-end
            lg:justify-between
            gap-6
          "
        >

          {/* Welcome */}

          <div>
            <p className="text-blue-600 font-semibold uppercase tracking-wide">
              Doctor Portal
            </p>

            <h1 className="mt-2 text-3xl lg:text-4xl font-bold text-slate-900">
              Welcome back, {doctor.name}
            </h1>

            <p className="mt-3 text-lg text-slate-600">
              Manage your appointments and patients
              from one place.
            </p>
          </div>

          {/* Dashboard Action Buttons */}

          <div
            className="
              flex
              flex-col
              sm:flex-row
              items-stretch
              sm:items-center
              gap-3
              lg:flex-shrink-0
            "
          >
            {/* Medical Records */}

            <button
              type="button"
              onClick={() =>
                navigate("/doctor/records")
              }
              className="
                self-start
                lg:self-auto
                flex
                items-center
                justify-center
                gap-2
                px-6
                py-3
                rounded-xl
                bg-white
                border
                border-blue-200
                text-blue-600
                font-semibold
                shadow-sm
                hover:bg-blue-50
                hover:border-blue-300
                transition
                whitespace-nowrap
              "
            >
              <FaCalendarAlt className="text-sm" />
              <span>Medical Records</span>
              <FaArrowRight className="text-sm" />
            </button>

            {/* Appointments */}

            <button
              type="button"
              onClick={() =>
                navigate("/doctor/appointments")
              }
              className="
                self-start
                lg:self-auto
                flex
                items-center
                justify-center
                gap-2
                px-6
                py-3
                rounded-xl
                bg-blue-600
                text-white
                font-semibold
                shadow-sm
                hover:bg-blue-700
                hover:shadow-md
                transition
                whitespace-nowrap
              "
            >
              <span>Appointments</span>
              <FaArrowRight className="text-sm" />
            </button>
          </div>

        </div>

        {/* =====================================================
            Statistics
        ===================================================== */}

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Today's Appointments */}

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
                <p className="text-slate-500">
                  Today's Appointments
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {loading
                    ? "..."
                    : todaysAppointments.length}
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
                  text-xl
                "
              >
                <FaCalendarAlt />
              </div>

            </div>
          </div>

          {/* Total Patients */}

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
                <p className="text-slate-500">
                  Total Patients
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {loading
                    ? "..."
                    : uniquePatients}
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
                  text-xl
                "
              >
                <FaUsers />
              </div>

            </div>
          </div>

          {/* Active Appointments */}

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
                <p className="text-slate-500">
                  Active Appointments
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {loading
                    ? "..."
                    : activeAppointments.length}
                </p>
              </div>

              <div
                className="
                  w-12
                  h-12
                  rounded-xl
                  bg-purple-100
                  text-purple-600
                  flex
                  items-center
                  justify-center
                  text-xl
                "
              >
                <FaClock />
              </div>

            </div>
          </div>

        </div>

        {/* =====================================================
            Error
        ===================================================== */}

        {error && (
          <div
            className="
              mt-8
              rounded-2xl
              border
              border-red-200
              bg-red-50
              p-5
              flex
              items-center
              gap-3
              text-red-700
            "
          >
            <FaExclamationCircle />

            <p className="font-medium">
              {error}
            </p>
          </div>
        )}

        {/* =====================================================
            Today's Appointments
        ===================================================== */}

        <section
          className="
            mt-10
            bg-white
            rounded-2xl
            border
            border-slate-200
            shadow-sm
            overflow-hidden
          "
        >

          <div className="p-6 border-b border-slate-200">

            <h2 className="text-2xl font-bold text-slate-900">
              Today's Appointments
            </h2>

            <p className="mt-1 text-slate-500">
              Appointments scheduled for today.
            </p>

          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Loading...
            </div>
          ) : (
            <UpcomingAppointments
              appointments={todaysAppointments}
              formatDate={formatDate}
              getStatusClass={getStatusClass}
              handleStatusUpdate={handleStatusUpdate}
              filterFuture={false}
              emptyMessage="No appointments today"
            />
          )}

        </section>

        {/* =====================================================
            Upcoming Appointments
        ===================================================== */}

        <section
          className="
            mt-8
            bg-white
            rounded-2xl
            border
            border-slate-200
            shadow-sm
            overflow-hidden
          "
        >

          <div className="p-6 border-b border-slate-200">

            <h2 className="text-2xl font-bold text-slate-900">
              Upcoming Appointments
            </h2>

            <p className="mt-1 text-slate-500">
              Your upcoming scheduled appointments.
            </p>

          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Loading...
            </div>
          ) : (
            <UpcomingAppointments
              appointments={activeAppointments}
              formatDate={formatDate}
              getStatusClass={getStatusClass}
              handleStatusUpdate={
                handleStatusUpdate
              }
            />
          )}

        </section>

      </main>
    </div>
  );
}

// =====================================================
// Upcoming Appointments Component
// =====================================================

function UpcomingAppointments({
  appointments,
  formatDate,
  getStatusClass,
  handleStatusUpdate,
  filterFuture = true,
  emptyMessage = "No upcoming appointments",
}) {
  const navigate = useNavigate();

  const today = new Date();

  const upcoming = (filterFuture
    ? appointments.filter((appointment) => {
        const appointmentDate =
          new Date(appointment.date);

        return appointmentDate >= today;
      })
    : appointments
  ).slice(0, 5);

  // =====================================================
  // No Upcoming Appointments
  // =====================================================

  if (upcoming.length === 0) {
    return (
      <div className="p-12 text-center">

        <FaCalendarAlt
          className="
            mx-auto
            text-4xl
            text-slate-300
          "
        />

        <p className="mt-4 text-lg font-semibold text-slate-600">
          {emptyMessage}
        </p>

      </div>
    );
  }

  // =====================================================
  // Upcoming Appointment List
  // =====================================================

  return (
    <div className="divide-y divide-slate-100">

      {upcoming.map((appointment) => (
        <div
          key={appointment._id}
          className="
            p-6
            hover:bg-slate-50
            transition
          "
        >

          <div
            className="
              flex
              flex-col
              lg:flex-row
              lg:items-center
              lg:justify-between
              gap-5
            "
          >

            {/* Patient Information */}

            <div>

              <h3 className="font-bold text-slate-900">
                {appointment.patient?.fullName ||
                  "Unknown Patient"}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {appointment.reason}
              </p>

            </div>

            {/* Date / Time / Actions */}

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-3
              "
            >

              {/* Date */}

              <span className="text-sm font-semibold text-slate-700">
                {formatDate(appointment.date)}
              </span>

              {/* Time */}

              <span className="text-sm font-semibold text-slate-700">
                {appointment.time}
              </span>

              {/* Status */}

              <span
                className={`
                  px-3
                  py-1
                  rounded-full
                  text-xs
                  font-semibold
                  ${getStatusClass(
                    appointment.status
                  )}
                `}
              >
                {appointment.status}
              </span>

              {/* Confirm Button */}

              {appointment.status === "Pending" && (
                <button
                  onClick={() =>
                    handleStatusUpdate(
                      appointment._id,
                      "Confirmed"
                    )
                  }
                  className="
                    px-3
                    py-1
                    rounded-lg
                    text-xs
                    font-semibold
                    bg-emerald-50
                    text-emerald-700
                    hover:bg-emerald-100
                    transition
                  "
                >
                  Confirm
                </button>
              )}

              {/* Complete Button */}

              {appointment.status === "Confirmed" && (
                <button
                  onClick={() =>
                    handleStatusUpdate(
                      appointment._id,
                      "Completed"
                    )
                  }
                  className="
                    px-3
                    py-1
                    rounded-lg
                    text-xs
                    font-semibold
                    bg-blue-50
                    text-blue-700
                    hover:bg-blue-100
                    transition
                  "
                >
                  Complete
                </button>
              )}

              {/* Cancel Button */}

              {(appointment.status === "Pending" ||
                appointment.status === "Confirmed") && (
                <button
                  onClick={() => {
                    const confirmed =
                      window.confirm(
                        "Are you sure you want to cancel this appointment?"
                      );

                    if (confirmed) {
                      handleStatusUpdate(
                        appointment._id,
                        "Cancelled"
                      );
                    }
                  }}
                  className="
                    px-3
                    py-1
                    rounded-lg
                    text-xs
                    font-semibold
                    bg-red-50
                    text-red-700
                    hover:bg-red-100
                    transition
                  "
                >
                  Cancel
                </button>
              )}

              {/* View Patient */}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/doctor/patient/${appointment._id}`
                  )
                }
                className="
                  px-3
                  py-1
                  rounded-lg
                  text-xs
                  font-semibold
                  bg-slate-100
                  text-slate-700
                  hover:bg-slate-200
                  transition
                "
              >
                View Patient
              </button>

            </div>

          </div>

        </div>
      ))}

    </div>
  );
}