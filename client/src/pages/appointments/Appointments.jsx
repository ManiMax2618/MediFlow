import { useEffect, useMemo, useState } from "react";

import {
  FaSearch,
  FaCalendarCheck,
  FaUserMd,
  FaUserInjured,
  FaClock,
  FaEye,
  FaTimes,
  FaEnvelope,
  FaBuilding,
} from "react-icons/fa";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

import { getAllAppointments } from "../../services/appointmentService";

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // Selected Appointment
  // ==========================================

  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // ==========================================
  // Fetch Appointments
  // ==========================================

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllAppointments();

      setAppointments(response.appointments || []);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // ==========================================
  // Filter Appointments
  // ==========================================

  const filteredAppointments = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return appointments.filter((appointment) => {
      const patientName =
        appointment.patient?.fullName?.toLowerCase() || "";

      const patientEmail =
        appointment.patient?.email?.toLowerCase() || "";

      const doctorName =
        appointment.doctor?.toLowerCase() || "";

      const department =
        appointment.department?.toLowerCase() || "";

      const matchesSearch =
        patientName.includes(searchText) ||
        patientEmail.includes(searchText) ||
        doctorName.includes(searchText) ||
        department.includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        appointment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [appointments, search, statusFilter]);

  // ==========================================
  // Status Style
  // ==========================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-100 text-amber-700";

      case "Confirmed":
        return "bg-blue-100 text-blue-700";

      case "Completed":
        return "bg-emerald-100 text-emerald-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // ==========================================
  // Format Date
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // ==========================================
  // Open Appointment Modal
  // ==========================================

  const handleViewAppointment = (appointment) => {
    setSelectedAppointment(appointment);
  };

  // ==========================================
  // Close Appointment Modal
  // ==========================================

  const handleCloseModal = () => {
    setSelectedAppointment(null);
  };

  return (
    <DashboardLayout>
      <div className="w-full">

        {/* ======================================
            PAGE HEADER
        ======================================= */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <h1
              className="
                text-3xl
                lg:text-4xl
                font-bold
                text-slate-900
              "
            >
              Appointments
            </h1>

            <p className="mt-2 text-slate-600">
              Manage and track all hospital appointments
            </p>
          </div>
        </div>

        {/* ======================================
            SEARCH
        ======================================= */}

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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, doctor or department..."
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

        {/* ======================================
            STATUS FILTERS
        ======================================= */}

        <div
          className="
            mt-6
            flex
            gap-2
            overflow-x-auto
            pb-2
          "
        >
          {[
            "All",
            "Pending",
            "Confirmed",
            "Completed",
            "Cancelled",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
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

        {/* ======================================
            ERROR
        ======================================= */}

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

        {/* ======================================
            LOADING
        ======================================= */}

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

        {/* ======================================
            EMPTY STATE
        ======================================= */}

        {!loading &&
          !error &&
          filteredAppointments.length === 0 && (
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
                <FaCalendarCheck />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                No appointments found
              </h2>

              <p className="mt-2 text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          )}

        {/* ======================================
            DESKTOP TABLE
        ======================================= */}

        {!loading &&
          !error &&
          filteredAppointments.length > 0 && (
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
                    <tr className="bg-slate-50 border-b border-slate-200">

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Patient
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Doctor
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Department
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Date
                      </th>

                      <th className="text-left px-6 py-5 text-sm font-bold text-slate-700">
                        Time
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
                    {filteredAppointments.map((appointment) => (
                      <tr
                        key={appointment._id}
                        className="
                          border-b
                          border-slate-100
                          last:border-b-0
                          hover:bg-slate-50
                          transition
                        "
                      >

                        {/* Patient */}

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
                              <FaUserInjured />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {appointment.patient?.fullName ||
                                  "Unknown Patient"}
                              </p>

                              <p className="text-xs text-slate-500">
                                {appointment.patient?.email || ""}
                              </p>
                            </div>

                          </div>
                        </td>

                        {/* Doctor */}

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">

                            <FaUserMd className="text-emerald-500" />

                            <span className="font-medium text-slate-700">
                              {appointment.doctor}
                            </span>

                          </div>
                        </td>

                        {/* Department */}

                        <td className="px-6 py-5">
                          <span className="text-slate-600">
                            {appointment.department}
                          </span>
                        </td>

                        {/* Date */}

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">

                            <FaCalendarCheck className="text-blue-500" />

                            <span className="text-slate-700">
                              {formatDate(appointment.date)}
                            </span>

                          </div>
                        </td>

                        {/* Time */}

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">

                            <FaClock className="text-orange-500" />

                            <span className="text-slate-700">
                              {appointment.time}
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
                                appointment.status
                              )}
                            `}
                          >
                            {appointment.status}
                          </span>

                        </td>

                        {/* Action */}

                        <td className="px-6 py-5 text-right">

                          <button
                            type="button"
                            onClick={() =>
                              handleViewAppointment(appointment)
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
                            title="View appointment"
                          >
                            <FaEye />
                          </button>

                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </div>
          )}

        {/* ======================================
            MOBILE CARDS
        ======================================= */}

        {!loading &&
          !error &&
          filteredAppointments.length > 0 && (
            <div
              className="
                lg:hidden
                mt-8
                space-y-4
              "
            >
              {filteredAppointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="
                    bg-white
                    rounded-2xl
                    border
                    border-slate-200
                    p-5
                    shadow-sm
                  "
                >

                  {/* Header */}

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
                          flex-shrink-0
                        "
                      >
                        <FaUserInjured />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-800">
                          {appointment.patient?.fullName ||
                            "Unknown Patient"}
                        </h3>

                        <p className="text-sm text-slate-500">
                          {appointment.patient?.email || ""}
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
                          appointment.status
                        )}
                      `}
                    >
                      {appointment.status}
                    </span>

                  </div>

                  {/* Details */}

                  <div className="mt-5 space-y-3">

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Doctor
                      </span>

                      <span className="text-sm font-semibold text-slate-700 text-right">
                        {appointment.doctor}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Department
                      </span>

                      <span className="text-sm font-semibold text-slate-700 text-right">
                        {appointment.department}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Date
                      </span>

                      <span className="text-sm font-semibold text-slate-700">
                        {formatDate(appointment.date)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Time
                      </span>

                      <span className="text-sm font-semibold text-slate-700">
                        {appointment.time}
                      </span>
                    </div>

                  </div>

                  {/* View */}

                  <button
                    type="button"
                    onClick={() =>
                      handleViewAppointment(appointment)
                    }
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
                    View Appointment
                  </button>

                </div>
              ))}
            </div>
          )}

      </div>

      {/* ======================================
          APPOINTMENT DETAILS MODAL
      ======================================= */}

      {selectedAppointment && (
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
          onClick={handleCloseModal}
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
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}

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
                  Appointment Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Complete appointment information
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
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
                title="Close"
              >
                <FaTimes />
              </button>

            </div>

            {/* Modal Body */}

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
                      {selectedAppointment.patient?.fullName ||
                        "Unknown Patient"}
                    </h3>

                    {selectedAppointment.patient?.email && (
                      <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                        <FaEnvelope />
                        {selectedAppointment.patient.email}
                      </div>
                    )}
                  </div>

                </div>

              </div>

              {/* Information Grid */}

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* Doctor */}

                <div
                  className="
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
                      <FaUserMd />
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Doctor
                      </p>

                      <p className="font-semibold text-slate-800">
                        {selectedAppointment.doctor || "-"}
                      </p>
                    </div>

                  </div>
                </div>

                {/* Department */}

                <div
                  className="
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
                        bg-purple-100
                        text-purple-600
                        flex
                        items-center
                        justify-center
                      "
                    >
                      <FaBuilding />
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Department
                      </p>

                      <p className="font-semibold text-slate-800">
                        {selectedAppointment.department || "-"}
                      </p>
                    </div>

                  </div>
                </div>

                {/* Date */}

                <div
                  className="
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
                        bg-blue-100
                        text-blue-600
                        flex
                        items-center
                        justify-center
                      "
                    >
                      <FaCalendarCheck />
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Date
                      </p>

                      <p className="font-semibold text-slate-800">
                        {formatDate(selectedAppointment.date)}
                      </p>
                    </div>

                  </div>
                </div>

                {/* Time */}

                <div
                  className="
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
                        bg-orange-100
                        text-orange-600
                        flex
                        items-center
                        justify-center
                      "
                    >
                      <FaClock />
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Time
                      </p>

                      <p className="font-semibold text-slate-800">
                        {selectedAppointment.time || "-"}
                      </p>
                    </div>

                  </div>
                </div>

              </div>

              {/* Status */}

              <div
                className="
                  mt-5
                  rounded-2xl
                  border
                  border-slate-200
                  p-5
                  flex
                  items-center
                  justify-between
                  gap-4
                "
              >

                <div>
                  <p className="text-sm text-slate-500">
                    Appointment Status
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    Current status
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
                      selectedAppointment.status
                    )}
                  `}
                >
                  {selectedAppointment.status || "-"}
                </span>

              </div>

            </div>

            {/* Modal Footer */}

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
                onClick={handleCloseModal}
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