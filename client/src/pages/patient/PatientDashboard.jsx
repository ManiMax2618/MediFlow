import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaCalendarCheck,
  FaUserMd,
  FaFileMedical,
  FaUser,
  FaArrowRight,
  FaClock,
  FaExclamationCircle,
  FaPills,
  FaFileInvoiceDollar,
} from "react-icons/fa";

import PatientNavbar from "../../components/patient/PatientNavbar";
import { getPatientDashboard } from "../../services/patientService";

export default function PatientDashboard() {
  const navigate = useNavigate();

  // =====================================================
  // State
  // =====================================================

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // Fetch Patient Dashboard
  // =====================================================

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPatientDashboard();

        setDashboard(response);

        // Keep local patient information updated
        if (response?.patient) {
          localStorage.setItem(
            "patient",
            JSON.stringify({
              id: response.patient._id,
              fullName: response.patient.fullName,
              email: response.patient.email,
            })
          );
        }
      } catch (err) {
        console.error("Patient dashboard error:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("patientToken");
          localStorage.removeItem("patient");

          navigate("/patient/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Failed to load your dashboard. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  // =====================================================
  // Cached Patient
  // =====================================================

  const getCachedPatient = () => {
    try {
      const data = localStorage.getItem("patient");

      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  };

  const cachedPatient = getCachedPatient();

  const patient = dashboard?.patient || cachedPatient;

  const patientName = patient?.fullName || "Patient";

  const firstName = patientName.split(" ")[0];

  // =====================================================
  // Dashboard Statistics
  // =====================================================

  const stats = dashboard?.stats || {
    appointments: 0,
    doctors: 0,
    medicalRecords: 0,
    profileComplete: false,
  };

  const upcomingAppointment =
    dashboard?.upcomingAppointment || null;

  // =====================================================
  // Format Date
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
  // Loading Value
  // =====================================================

  const statValue = (value) => {
    return loading ? "..." : value;
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* =================================================
          FIXED PATIENT NAVBAR
      ================================================= */}

      <PatientNavbar />

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="w-full px-4 sm:px-6 lg:px-8 pt-28 pb-6 md:pt-32 md:pb-8 lg:pt-36 lg:pb-10">

        <div className="max-w-[1600px] mx-auto">

          {/* =================================================
              WELCOME
          ================================================= */}

          <section className="mb-8">

            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
              Patient Portal
            </p>

            <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800">
              Welcome back, {firstName} 👋
            </h1>

            <p className="mt-2 text-sm sm:text-base text-slate-500 max-w-2xl">
              Manage your healthcare appointments,
              doctors, billing and medical information
              from one place.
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

            {/* Appointments */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Appointments
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {statValue(stats.appointments)}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Total appointments
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FaCalendarCheck size={20} />
                </div>

              </div>

            </div>

            {/* Doctors */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Doctors
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {statValue(stats.doctors)}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Active doctors
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FaUserMd size={20} />
                </div>

              </div>

            </div>

            {/* Medical Records */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Medical Records
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {statValue(stats.medicalRecords)}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Active records
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                  <FaFileMedical size={20} />
                </div>

              </div>

            </div>

            {/* Profile */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-slate-500">
                    Profile
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-slate-800">
                    {loading
                      ? "..."
                      : stats.profileComplete
                      ? "Complete"
                      : "Incomplete"}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    Personal information
                  </p>

                </div>

                <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <FaUser size={20} />
                </div>

              </div>

            </div>

          </section>

          {/* =================================================
              APPOINTMENT + QUICK ACTIONS
          ================================================= */}

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

            {/* =================================================
                UPCOMING APPOINTMENT
            ================================================= */}

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <div className="flex items-center justify-between mb-5">

                <div>

                  <h2 className="text-lg font-bold text-slate-800">
                    Upcoming Appointment
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Your next scheduled appointment
                  </p>

                </div>

                <FaCalendarCheck className="text-blue-600 text-xl" />

              </div>

              {loading ? (

                <div className="p-6 rounded-xl bg-slate-50 text-center text-slate-500">
                  Loading appointment...
                </div>

              ) : upcomingAppointment ? (

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                    <div>

                      <p className="text-sm text-blue-600 font-semibold">
                        Appointment
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-slate-800">
                        {upcomingAppointment.doctor || "Doctor"}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {upcomingAppointment.department ||
                          "Department"}
                      </p>

                    </div>

                    <div className="sm:text-right">

                      <p className="font-semibold text-slate-800">
                        {formatDate(upcomingAppointment.date)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {upcomingAppointment.time || "-"}
                      </p>

                    </div>

                  </div>

                  <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <span className="inline-flex w-fit rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-semibold">
                      {upcomingAppointment.status || "Pending"}
                    </span>

                    <Link
                      to="/patient/appointments"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      View appointments
                      <FaArrowRight />
                    </Link>

                  </div>

                </div>

              ) : (

                <div className="p-6 rounded-xl bg-slate-50 text-center">

                  <FaCalendarCheck className="mx-auto text-3xl text-slate-300 mb-3" />

                  <p className="font-semibold text-slate-700">
                    No upcoming appointments
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Book an appointment with a doctor.
                  </p>

                  <Link
                    to="/patient/book-appointment"
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
                  >
                    Book Appointment
                    <FaArrowRight />
                  </Link>

                </div>

              )}

            </div>

            {/* =================================================
                QUICK ACTIONS
            ================================================= */}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-800">
                Quick Actions
              </h2>

              <p className="text-sm text-slate-500 mt-1 mb-5">
                Common patient actions
              </p>

              <div className="space-y-3">

                {/* Book Appointment */}

                <Link
                  to="/patient/book-appointment"
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                >

                  <div className="flex items-center gap-3">

                    <FaCalendarCheck />

                    <div>

                      <p className="font-semibold">
                        Book Appointment
                      </p>

                      <p className="text-xs text-blue-500">
                        Schedule a consultation
                      </p>

                    </div>

                  </div>

                  <FaArrowRight />

                </Link>

                {/* My Appointments */}

                <Link
                  to="/patient/appointments"
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100 transition"
                >

                  <div className="flex items-center gap-3">

                    <FaClock />

                    <div>

                      <p className="font-semibold">
                        My Appointments
                      </p>

                      <p className="text-xs text-slate-500">
                        View appointment history
                      </p>

                    </div>

                  </div>

                  <FaArrowRight className="text-slate-400" />

                </Link>

                {/* Medical Records */}

                <Link
                  to="/patient/records"
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition"
                >

                  <div className="flex items-center gap-3">

                    <FaFileMedical />

                    <div>

                      <p className="font-semibold text-slate-700">
                        Medical Records
                      </p>

                      <p className="text-xs text-purple-500">
                        View your medical history
                      </p>

                    </div>

                  </div>

                  <FaArrowRight className="text-purple-500" />

                </Link>

                {/* Prescriptions */}

                <Link
                  to="/patient/prescriptions"
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                >

                  <div className="flex items-center gap-3">

                    <FaPills />

                    <div>

                      <p className="font-semibold text-slate-700">
                        Prescriptions
                      </p>

                      <p className="text-xs text-indigo-500">
                        View your medicines
                      </p>

                    </div>

                  </div>

                  <FaArrowRight className="text-indigo-500" />

                </Link>

                {/* Billing */}

                <Link
                  to="/patient/billing"
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition"
                >

                  <div className="flex items-center gap-3">

                    <FaFileInvoiceDollar />

                    <div>

                      <p className="font-semibold text-slate-700">
                        Billing
                      </p>

                      <p className="text-xs text-emerald-500">
                        View your invoices and payments
                      </p>

                    </div>

                  </div>

                  <FaArrowRight className="text-emerald-500" />

                </Link>

                {/* My Profile */}

                <Link
                  to="/patient/profile"
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 transition"
                >

                  <div className="flex items-center gap-3">

                    <FaUser />

                    <div>

                      <p className="font-semibold text-slate-700">
                        My Profile
                      </p>

                      <p className="text-xs text-orange-500">
                        View and edit your profile
                      </p>

                    </div>

                  </div>

                  <FaArrowRight className="text-orange-500" />

                </Link>

              </div>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}