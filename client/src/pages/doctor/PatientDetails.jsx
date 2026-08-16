import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaHospital,
  FaSignOutAlt,
  FaUserMd,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaVenusMars,
  FaTint,
  FaStethoscope,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

import { getDoctorAppointments } from "../../services/doctorService";

export default function PatientDetails() {
  const navigate = useNavigate();
  const { appointmentId } = useParams();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const response = await getDoctorAppointments();

        const foundAppointment =
          response.appointments?.find(
            (item) => item._id === appointmentId
          );

        if (!foundAppointment) {
          toast.error("Appointment not found");
          navigate("/doctor/dashboard", {
            replace: true,
          });
          return;
        }

        setAppointment(foundAppointment);
      } catch (error) {
        console.error(
          "Fetch patient details error:",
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

        toast.error(
          error.response?.data?.message ||
            "Failed to load patient details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [appointmentId, navigate]);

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
  // Calculate Age
  // =====================================================

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return "N/A";

    const birthDate = new Date(dateOfBirth);
    const today = new Date();

    let age =
      today.getFullYear() -
      birthDate.getFullYear();

    const monthDifference =
      today.getMonth() -
      birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 &&
        today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div
            className="
              w-10
              h-10
              mx-auto
              border-4
              border-blue-200
              border-t-blue-600
              rounded-full
              animate-spin
            "
          />

          <p className="mt-4 text-slate-500">
            Loading patient details...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // No Appointment
  // =====================================================

  if (!appointment) {
    return null;
  }

  const patient = appointment.patient;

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

            {/* Logo */}

            <div
              onClick={() => navigate("/doctor/dashboard")}
              className="flex items-center gap-3 shrink-0 cursor-pointer"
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
                <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-xs sm:text-sm text-slate-500">
                  Doctor Portal
                </p>
              </div>
            </div>

            {/* Back to Dashboard */}

            <button
              type="button"
              onClick={() => navigate("/doctor/dashboard")}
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
              <span className="text-lg">←</span>

              <span className="hidden sm:inline">
                Dashboard
              </span>

              <span className="sm:hidden">
                Back
              </span>
            </button>

          </div>
        </div>
      </header>

      {/* =====================================================
          Main
      ===================================================== */}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10">

        {/* Page Header */}

        <div className="mb-6">

          <p className="text-blue-600 text-sm font-semibold uppercase tracking-wide">
            Doctor Portal
          </p>

          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
            Patient Details
          </h1>

          <p className="mt-2 text-sm sm:text-base text-slate-500">
            Review patient information before starting the consultation.
          </p>

        </div>

        {/* =====================================================
            Patient Profile
        ===================================================== */}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Profile Header */}

          <div className="p-5 sm:p-7 border-b border-slate-200">

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">

              <div
                className="
                  w-16
                  h-16
                  rounded-2xl
                  bg-blue-100
                  text-blue-600
                  flex
                  items-center
                  justify-center
                  text-2xl
                  flex-shrink-0
                "
              >
                <FaUser />
              </div>

              <div>

                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {patient?.fullName ||
                    "Unknown Patient"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Patient ID:{" "}
                  {patient?._id || "N/A"}
                </p>

              </div>

            </div>

          </div>

          {/* =====================================================
              Patient Information
          ===================================================== */}

          <div className="p-5 sm:p-7">

            <h3 className="text-lg font-bold text-slate-900 mb-5">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* Email */}

              <InfoCard
                icon={<FaEnvelope />}
                label="Email"
                value={
                  patient?.email || "Not available"
                }
              />

              {/* Phone */}

              <InfoCard
                icon={<FaPhone />}
                label="Phone"
                value={
                  patient?.phone || "Not available"
                }
              />

              {/* Date of Birth */}

              <InfoCard
                icon={<FaCalendarAlt />}
                label="Date of Birth"
                value={formatDate(
                  patient?.dateOfBirth
                )}
              />

              {/* Age */}

              <InfoCard
                icon={<FaUser />}
                label="Age"
                value={`${calculateAge(
                  patient?.dateOfBirth
                )} years`}
              />

              {/* Gender */}

              <InfoCard
                icon={<FaVenusMars />}
                label="Gender"
                value={
                  patient?.gender || "Not available"
                }
              />

              {/* Blood Group */}

              <InfoCard
                icon={<FaTint />}
                label="Blood Group"
                value={
                  patient?.bloodGroup ||
                  "Not available"
                }
              />

            </div>

          </div>

        </section>

        {/* =====================================================
            Appointment Information
        ===================================================== */}

        <section className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm">

          <div className="p-5 sm:p-7">

            <div className="flex items-center gap-3 mb-6">

              <div
                className="
                  w-10
                  h-10
                  rounded-xl
                  bg-purple-100
                  text-purple-600
                  flex
                  items-center
                  justify-center
                "
              >
                <FaCalendarAlt />
              </div>

              <div>

                <h2 className="text-lg font-bold text-slate-900">
                  Appointment Information
                </h2>

                <p className="text-sm text-slate-500">
                  Current appointment details
                </p>

              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              <InfoCard
                label="Department"
                value={
                  appointment.department ||
                  "Not available"
                }
              />

              <InfoCard
                label="Date"
                value={formatDate(
                  appointment.date
                )}
              />

              <InfoCard
                label="Time"
                value={
                  appointment.time || "Not available"
                }
              />

              <InfoCard
                label="Status"
                value={appointment.status}
                status
              />

            </div>

            {/* Reason */}

            <div className="mt-5">

              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Reason for Visit
              </p>

              <div className="mt-2 p-4 rounded-xl bg-slate-50 border border-slate-200">

                <p className="text-slate-700 leading-relaxed">
                  {appointment.reason ||
                    "No reason provided"}
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            Consultation Action
        ===================================================== */}

        <section className="mt-6">

          <div
            className="
              bg-blue-600
              rounded-2xl
              p-5
              sm:p-7
              text-white
              flex
              flex-col
              lg:flex-row
              lg:items-center
              lg:justify-between
              gap-5
            "
          >

            <div>

              <div className="flex items-center gap-3">

                <FaStethoscope className="text-xl" />

                <h2 className="text-lg sm:text-xl font-bold">
                  Ready to start the consultation?
                </h2>

              </div>

              <p className="mt-2 text-sm text-blue-100 max-w-xl">
                Review the patient's information and
                continue to the consultation screen to
                record symptoms, diagnosis, prescriptions,
                and notes.
              </p>

            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/doctor/patient/${patient._id}/history`
                  )
                }
                className="
                  w-full
                  sm:w-auto
                  px-6
                  py-3
                  rounded-xl
                  bg-blue-50
                  text-blue-700
                  font-semibold
                  hover:bg-blue-100
                  transition
                  whitespace-nowrap
                "
              >
                View Patient History
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/doctor/consultation/${appointment._id}`
                  )
                }
                disabled={
                  appointment.status === "Cancelled"
                }
                className="
                  w-full
                  sm:w-auto
                  px-6
                  py-3
                  rounded-xl
                  bg-white
                  text-blue-700
                  font-semibold
                  hover:bg-blue-50
                  transition
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  whitespace-nowrap
                "
              >
                Start Consultation
              </button>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

// =====================================================
// Reusable Information Card
// =====================================================

function InfoCard({
  icon,
  label,
  value,
  status = false,
}) {
  return (
    <div
      className="
        p-4
        rounded-xl
        border
        border-slate-200
        bg-slate-50
      "
    >

      <div className="flex items-center gap-3">

        {icon && (
          <div
            className="
              w-9
              h-9
              rounded-lg
              bg-white
              text-blue-600
              flex
              items-center
              justify-center
              border
              border-slate-200
              flex-shrink-0
            "
          >
            {icon}
          </div>
        )}

        <div className="min-w-0">

          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {label}
          </p>

          {status ? (
            <span
              className={`
                inline-flex
                mt-1
                px-2.5
                py-1
                rounded-full
                text-xs
                font-semibold
                ${
                  value === "Confirmed"
                    ? "bg-emerald-100 text-emerald-700"
                    : value === "Completed"
                    ? "bg-blue-100 text-blue-700"
                    : value === "Cancelled"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
                }
              `}
            >
              {value}
            </span>
          ) : (
            <p className="mt-1 text-sm font-semibold text-slate-800 break-words">
              {value}
            </p>
          )}

        </div>

      </div>

    </div>
  );
}
