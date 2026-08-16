import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaHospital,
  FaSignOutAlt,
  FaUserMd,
  FaSearch,
  FaCalendarAlt,
  FaClock,
  FaUser,
  FaEye,
  FaStethoscope,
  FaCheckCircle,
  FaTimesCircle,
  FaFilter,
} from "react-icons/fa";

import {
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
} from "../../services/doctorService";

export default function DoctorAppointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const doctor = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("doctor") || "{}");
    } catch {
      return {};
    }
  }, []);

  // =====================================================
  // Fetch Appointments
  // =====================================================

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await getDoctorAppointments();
      setAppointments(response.appointments || []);
    } catch (error) {
      console.error("Fetch doctor appointments error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("doctorToken");
        localStorage.removeItem("doctor");
        navigate("/doctor/login", { replace: true });
        return;
      }

      const message =
        error.response?.data?.message ||
        "Failed to load appointments";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("doctorToken");
    localStorage.removeItem("doctor");
    navigate("/doctor/login", { replace: true });
  };

  // =====================================================
  // Helpers
  // =====================================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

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

  const getStatusIcon = (status) => {
    switch (status) {
      case "Confirmed":
        return <FaCheckCircle />;
      case "Completed":
        return <FaCheckCircle />;
      case "Cancelled":
        return <FaTimesCircle />;
      default:
        return <FaClock />;
    }
  };

  // =====================================================
  // Filter Appointments
  // =====================================================

  const filteredAppointments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return [...appointments]
      .filter((appointment) => {
        if (statusFilter !== "All") {
          return appointment.status === statusFilter;
        }

        return true;
      })
      .filter((appointment) => {
        if (!dateFilter) return true;

        const appointmentDate = new Date(appointment.date);
        const year = appointmentDate.getFullYear();
        const month = String(appointmentDate.getMonth() + 1).padStart(2, "0");
        const day = String(appointmentDate.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}` === dateFilter;
      })
      .filter((appointment) => {
        if (!search) return true;

        const patient = appointment.patient || {};

        return (
          patient.fullName?.toLowerCase().includes(search) ||
          patient.email?.toLowerCase().includes(search) ||
          patient.phone?.toLowerCase().includes(search) ||
          appointment.reason?.toLowerCase().includes(search) ||
          appointment.department?.toLowerCase().includes(search)
        );
      })
      .sort((a, b) => {
        const first = new Date(a.date).getTime();
        const second = new Date(b.date).getTime();

        if (first !== second) return first - second;

        return String(a.time || "").localeCompare(String(b.time || ""));
      });
  }, [appointments, searchTerm, statusFilter, dateFilter]);

  // =====================================================
  // Statistics
  // =====================================================

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((item) => item.status === "Pending").length,
      confirmed: appointments.filter((item) => item.status === "Confirmed").length,
      completed: appointments.filter((item) => item.status === "Completed").length,
      cancelled: appointments.filter((item) => item.status === "Cancelled").length,
    };
  }, [appointments]);

  // =====================================================
  // Update Status
  // =====================================================

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      setUpdatingId(appointmentId);

      await updateDoctorAppointmentStatus(appointmentId, status);

      setAppointments((current) =>
        current.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, status }
            : appointment
        )
      );

      if (status === "Confirmed") {
        toast.success("Appointment confirmed successfully");
      } else if (status === "Completed") {
        toast.success("Appointment completed successfully");
      } else if (status === "Cancelled") {
        toast.success("Appointment cancelled successfully");
      }
    } catch (error) {
      console.error("Update appointment status error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update appointment status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <DoctorNavbar
          doctor={doctor}
          onLogout={handleLogout}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-4 text-slate-600">
                Loading appointments...
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DoctorNavbar
        doctor={doctor}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10">
        {/* =====================================================
            Page Header
        ===================================================== */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">
          <div>
            <p className="text-blue-600 font-semibold uppercase tracking-wide text-sm">
              Doctor Portal
            </p>

            <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900">
              Appointments
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your appointments and patient consultations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/doctor/dashboard")}
            className="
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
            <span>Dashboard</span>
         </button>
        </div>

        {/* =====================================================
            Statistics
        ===================================================== */}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard label="Total" value={stats.total} icon={<FaCalendarAlt />} />
          <StatCard label="Pending" value={stats.pending} icon={<FaClock />} />
          <StatCard label="Confirmed" value={stats.confirmed} icon={<FaCheckCircle />} />
          <StatCard label="Completed" value={stats.completed} icon={<FaStethoscope />} />
          <StatCard label="Cancelled" value={stats.cancelled} icon={<FaTimesCircle />} />
        </div>

        {/* =====================================================
            Filters
        ===================================================== */

        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search patient, email, phone, reason..."
                className="
                  w-full
                  pl-11
                  pr-4
                  py-3
                  rounded-xl
                  border
                  border-slate-200
                  bg-slate-50
                  text-slate-800
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                  focus:border-blue-500
                "
              />
            </div>

            <div className="relative">
              <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="
                  appearance-none
                  w-full
                  md:w-44
                  pl-9
                  pr-8
                  py-3
                  rounded-xl
                  border
                  border-slate-200
                  bg-slate-50
                  text-slate-700
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                "
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="
                w-full
                md:w-44
                px-4
                py-3
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                text-slate-700
                outline-none
                focus:ring-2
                focus:ring-blue-500
              "
            />
          </div>

          {(searchTerm || statusFilter !== "All" || dateFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
                setDateFilter("");
              }}
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>

        /* =====================================================
            Result Count
        ===================================================== */}

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filteredAppointments.length}</span> appointment{filteredAppointments.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* =====================================================
            Empty State
        ===================================================== */}

        {filteredAppointments.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <FaCalendarAlt className="text-xl" />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              No appointments found
            </h2>

            <p className="mt-2 text-slate-500 max-w-md mx-auto">
              Try changing your search or filters to find appointments.
            </p>
          </div>
        ) : (
          <>
            {/* =================================================
                Desktop Table
            ================================================= */}

            <div className="hidden lg:block bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Patient
                      </th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Appointment
                      </th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Reason
                      </th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                        Status
                      </th>
                      <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredAppointments.map((appointment) => (
                      <tr key={appointment._id} className="hover:bg-slate-50 transition">
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                              <FaUser />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {appointment.patient?.fullName || "Unknown Patient"}
                              </p>
                              <p className="text-sm text-slate-500">
                                {appointment.patient?.phone || appointment.patient?.email || "No contact"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center gap-2 text-slate-700">
                            <FaCalendarAlt className="text-blue-500" />
                            <span>{formatDate(appointment.date)}</span>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                            <FaClock />
                            <span>{appointment.time || "N/A"}</span>
                          </div>
                        </td>

                        <td className="px-5 py-5 max-w-xs">
                          <p className="font-medium text-slate-700 truncate">
                            {appointment.reason || "No reason provided"}
                          </p>
                          <p className="text-sm text-slate-500 mt-1">
                            {appointment.department || "General"}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <StatusBadge status={appointment.status} icon={getStatusIcon(appointment.status)} className={getStatusClass(appointment.status)} />
                        </td>

                        <td className="px-5 py-5">
                          <AppointmentActions
                            appointment={appointment}
                            updatingId={updatingId}
                            onStatusUpdate={handleStatusUpdate}
                            onView={() => navigate(`/doctor/patient/${appointment._id}`)}
                            onConsult={() => navigate(`/doctor/consultation/${appointment._id}`)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* =================================================
                Mobile / Tablet Cards
            ================================================= */}

            <div className="lg:hidden space-y-4">
              {filteredAppointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                        <FaUser />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 truncate">
                          {appointment.patient?.fullName || "Unknown Patient"}
                        </h3>

                        <p className="text-sm text-slate-500 truncate">
                          {appointment.patient?.phone || appointment.patient?.email || "No contact"}
                        </p>
                      </div>
                    </div>

                    <StatusBadge
                      status={appointment.status}
                      icon={getStatusIcon(appointment.status)}
                      className={getStatusClass(appointment.status)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                    <InfoItem
                      icon={<FaCalendarAlt />}
                      label="Date"
                      value={formatDate(appointment.date)}
                    />

                    <InfoItem
                      icon={<FaClock />}
                      label="Time"
                      value={appointment.time || "N/A"}
                    />
                  </div>

                  <div className="mt-4 p-3 rounded-xl bg-slate-50">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Reason
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {appointment.reason || "No reason provided"}
                    </p>
                  </div>

                  <AppointmentActions
                    appointment={appointment}
                    updatingId={updatingId}
                    onStatusUpdate={handleStatusUpdate}
                    onView={() => navigate(`/doctor/patient/${appointment._id}`)}
                    onConsult={() => navigate(`/doctor/consultation/${appointment._id}`)}
                    mobile
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// =====================================================
// Doctor Navbar
// =====================================================

function DoctorNavbar({ doctor, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isDashboard = location.pathname === "/doctor/dashboard";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="min-h-20 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate("/doctor/dashboard")}
            className="flex items-center gap-3 shrink-0 text-left"
          >
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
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
          </button>

          <div className="flex items-center gap-3 sm:gap-4">
            {!isDashboard && (
              <button
                type="button"
                onClick={() => navigate("/doctor/dashboard")}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg text-blue-600 font-semibold hover:bg-blue-50 transition"
              >
                ← Dashboard
              </button>
            )}

            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800">
                {doctor?.name || "Doctor"}
              </p>
              <p className="text-xs text-slate-500">
                {doctor?.specialization || "Medical Professional"}
              </p>
            </div>

            <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <FaUserMd />
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50 transition"
            >
              <FaSignOutAlt />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// =====================================================
// Stat Card
// =====================================================

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            {label}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {value}
          </p>
        </div>

        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
}

// =====================================================
// Status Badge
// =====================================================

function StatusBadge({ status, icon, className }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${className}`}
    >
      {icon}
      {status || "Pending"}
    </span>
  );
}

// =====================================================
// Info Item
// =====================================================

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
      <div className="text-blue-600">{icon}</div>
      <div>
        <p className="text-xs text-slate-400 font-medium">{label}</p>
        <p className="text-sm font-semibold text-slate-700">{value}</p>
      </div>
    </div>
  );
}

// =====================================================
// Appointment Actions
// =====================================================

function AppointmentActions({
  appointment,
  updatingId,
  onStatusUpdate,
  onView,
  onConsult,
  mobile = false,
}) {
  const isUpdating = updatingId === appointment._id;

  if (mobile) {
    return (
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button
          type="button"
          onClick={onView}
          className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
        >
          <FaEye />
          View
        </button>

        {appointment.status === "Pending" && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusUpdate(appointment._id, "Confirmed")}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:opacity-60 transition"
          >
            <FaCheckCircle />
            {isUpdating ? "Updating..." : "Confirm"}
          </button>
        )}

        {appointment.status === "Confirmed" && (
          <button
            type="button"
            onClick={onConsult}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition"
          >
            <FaStethoscope />
            Consult
          </button>
        )}


        {appointment.status === "Pending" && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusUpdate(appointment._id, "Cancelled")}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-red-200 text-red-600 font-semibold text-sm hover:bg-red-50 disabled:opacity-60 transition"
          >
            <FaTimesCircle />
            Cancel
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex justify-end items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={onView}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
      >
        <FaEye />
        View
      </button>

      {appointment.status === "Pending" && (
        <>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusUpdate(appointment._id, "Confirmed")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
          >
            <FaCheckCircle />
            {isUpdating ? "Updating..." : "Confirm"}
          </button>

          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusUpdate(appointment._id, "Cancelled")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 disabled:opacity-60 transition"
          >
            <FaTimesCircle />
            Cancel
          </button>
        </>
      )}

      {appointment.status === "Confirmed" && (
        <button
          type="button"
          onClick={onConsult}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
        >
          <FaStethoscope />
          Consult
        </button>
      )}

    </div>
  );
}