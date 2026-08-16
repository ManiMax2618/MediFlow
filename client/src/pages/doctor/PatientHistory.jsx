import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  FaHospital,
  FaArrowLeft,
  FaUser,
  FaCalendarAlt,
  FaStethoscope,
  FaNotesMedical,
  FaPills,
  FaFlask,
  FaSignOutAlt,
  FaUserMd,
} from "react-icons/fa";

import { toast } from "react-hot-toast";

import {
  getDoctorPatientHistory,
  getDoctorAppointments,
} from "../../services/doctorService";

export default function PatientHistory() {
  const navigate = useNavigate();
  const { patientId } = useParams();

  const [records, setRecords] = useState([]);
  const [patient, setPatient] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // Doctor Information
  // =====================================================

  const doctor = JSON.parse(
    localStorage.getItem("doctor") || "{}"
  );

  // =====================================================
  // Fetch Patient History
  // =====================================================

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        // ---------------------------------------------
        // Get medical history
        // ---------------------------------------------

        const historyResponse =
          await getDoctorPatientHistory(
            patientId
          );

        setRecords(
          historyResponse.records || []
        );

        // ---------------------------------------------
        // Get patient information
        // ---------------------------------------------

        const appointmentResponse =
          await getDoctorAppointments();

        const appointment =
          appointmentResponse.appointments?.find(
            (item) =>
              item.patient?._id === patientId
          );

        if (appointment?.patient) {
          setPatient(appointment.patient);
        }
      } catch (error) {
        console.error(
          "Fetch patient history error:",
          error
        );

        if (error.response?.status === 401) {
          localStorage.removeItem(
            "doctorToken"
          );

          localStorage.removeItem("doctor");

          navigate("/doctor/login", {
            replace: true,
          });

          return;
        }

        const message =
          error.response?.data?.message ||
          "Failed to load patient history";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [patientId, navigate]);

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
  // Format Date & Time
  // =====================================================

  const formatDateTime = (dateValue) => {
    if (!dateValue) return "N/A";

    return new Date(dateValue).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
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
        today.getDate() <
          birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("doctorToken");
    localStorage.removeItem("doctor");

    navigate("/doctor/login", {
      replace: true,
    });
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
            Loading patient history...
          </p>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =====================================================
          Navbar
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
              onClick={() =>
                navigate("/doctor/dashboard")
              }
              className="
                flex
                items-center
                gap-3
                cursor-pointer
                shrink-0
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

                <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-xs sm:text-sm text-slate-500">
                  Doctor Portal
                </p>

              </div>

            </div>

            {/* Desktop */}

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

              <button
                type="button"
                onClick={() =>
                  navigate("/doctor/dashboard")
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
                "
              >
                <FaUserMd />
              </button>

              <button
                type="button"
                onClick={handleLogout}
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

            {/* Mobile */}

            <div className="flex md:hidden items-center gap-2">

              <button
                type="button"
                onClick={() =>
                  navigate("/doctor/dashboard")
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
                "
              >
                <FaUserMd />
              </button>

              <button
                type="button"
                onClick={handleLogout}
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10">

        {/* Back */}

        <button
          type="button"
          onClick={() =>
            navigate(-1)
          }
          className="
            flex
            items-center
            gap-2
            text-blue-600
            font-semibold
            hover:text-blue-700
            transition
            mb-6
          "
        >
          <FaArrowLeft />
          Back
        </button>

        {/* =====================================================
            Header
        ===================================================== */}

        <div className="mb-8">

          <p className="text-blue-600 text-sm font-semibold uppercase tracking-wide">
            Doctor Portal
          </p>

          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
            Patient History
          </h1>

          <p className="mt-2 text-sm sm:text-base text-slate-500">
            Review previous consultations and medical
            records for this patient.
          </p>

        </div>

        {/* =====================================================
            Patient Summary
        ===================================================== */}

        {patient && (
          <section
            className="
              bg-white
              rounded-2xl
              border
              border-slate-200
              shadow-sm
              overflow-hidden
              mb-8
            "
          >

            <div className="p-5 sm:p-7">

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
                    {patient.fullName ||
                      "Unknown Patient"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Patient ID:{" "}
                    {patient._id || "N/A"}
                  </p>

                </div>

              </div>

              <div
                className="
                  mt-6
                  grid
                  grid-cols-1
                  sm:grid-cols-2
                  lg:grid-cols-4
                  gap-4
                "
              >

                <SummaryItem
                  label="Date of Birth"
                  value={formatDate(
                    patient.dateOfBirth
                  )}
                />

                <SummaryItem
                  label="Age"
                  value={
                    patient.dateOfBirth
                      ? `${calculateAge(
                          patient.dateOfBirth
                        )} years`
                      : "N/A"
                  }
                />

                <SummaryItem
                  label="Gender"
                  value={
                    patient.gender ||
                    "Not available"
                  }
                />

                <SummaryItem
                  label="Blood Group"
                  value={
                    patient.bloodGroup ||
                    "Not available"
                  }
                />

              </div>

            </div>
          </section>
        )}

        {/* =====================================================
            Error
        ===================================================== */}

        {error && (
          <div
            className="
              mb-8
              p-5
              rounded-2xl
              bg-red-50
              border
              border-red-200
              text-red-700
            "
          >
            {error}
          </div>
        )}

        {/* =====================================================
            History Header
        ===================================================== */}

        <div className="flex items-center justify-between mb-5">

          <div>

            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Medical History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {records.length}{" "}
              {records.length === 1
                ? "medical record"
                : "medical records"}
            </p>

          </div>

        </div>

        {/* =====================================================
            Empty History
        ===================================================== */}

        {records.length === 0 ? (
          <section
            className="
              bg-white
              rounded-2xl
              border
              border-slate-200
              shadow-sm
              p-10
              sm:p-14
              text-center
            "
          >

            <FaNotesMedical
              className="
                mx-auto
                text-5xl
                text-slate-300
              "
            />

            <h3 className="mt-5 text-lg font-bold text-slate-700">
              No Medical History
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No previous medical records are
              available for this patient.
            </p>

          </section>
        ) : (
          <div className="space-y-6">

            {records.map((record) => (
              <MedicalHistoryCard
                key={record._id}
                record={record}
                formatDate={formatDate}
                formatDateTime={formatDateTime}
              />
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

// =====================================================
// Summary Item
// =====================================================

function SummaryItem({ label, value }) {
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
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

// =====================================================
// Medical History Card
// =====================================================

function MedicalHistoryCard({
  record,
  formatDate,
  formatDateTime,
}) {
  return (
    <article
      className="
        bg-white
        rounded-2xl
        border
        border-slate-200
        shadow-sm
        overflow-hidden
      "
    >

      {/* Header */}

      <div
        className="
          p-5
          sm:p-6
          border-b
          border-slate-200
          flex
          flex-col
          sm:flex-row
          sm:items-center
          sm:justify-between
          gap-4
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
            <FaStethoscope />
          </div>

          <div>

            <h3 className="font-bold text-slate-900">
              {record.recordType ||
                "Medical Record"}
            </h3>

            <p className="text-sm text-slate-500">
              {formatDate(record.recordDate)}
            </p>

          </div>

        </div>

        {record.doctor && (
          <div className="text-left sm:text-right">

            <p className="text-xs text-slate-400 uppercase font-semibold">
              Doctor
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-800">
              {record.doctor.name ||
                "Unknown Doctor"}
            </p>

            {record.doctor.specialization && (
              <p className="text-xs text-slate-500">
                {record.doctor.specialization}
              </p>
            )}

          </div>
        )}

      </div>

      {/* Content */}

      <div className="p-5 sm:p-6 space-y-6">

        {/* Diagnosis */}

        <HistorySection
          icon={<FaStethoscope />}
          title="Diagnosis"
        >
          <p className="text-slate-700 leading-relaxed">
            {record.diagnosis ||
              "No diagnosis recorded."}
          </p>
        </HistorySection>

        {/* Symptoms */}

        {record.symptoms && (
          <HistorySection
            icon={<FaNotesMedical />}
            title="Symptoms"
          >
            <p className="text-slate-700 leading-relaxed">
              {record.symptoms}
            </p>
          </HistorySection>
        )}

        {/* Prescriptions */}

        {Array.isArray(
          record.prescriptions
        ) &&
          record.prescriptions.length > 0 && (
            <HistorySection
              icon={<FaPills />}
              title="Prescriptions"
            >

              <div className="space-y-3">

                {record.prescriptions.map(
                  (medicine, index) => (
                    <div
                      key={medicine._id || index}
                      className="
                        p-4
                        rounded-xl
                        bg-slate-50
                        border
                        border-slate-200
                      "
                    >

                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                        <div>

                          <p className="font-bold text-slate-900">
                            {medicine.medicineName ||
                              "Medicine"}
                          </p>

                          <p className="mt-1 text-sm text-slate-600">
                            Dosage:{" "}
                            {medicine.dosage ||
                              "N/A"}
                          </p>

                        </div>

                        <div className="text-sm text-slate-600">

                          <p>
                            <span className="font-semibold">
                              Frequency:
                            </span>{" "}
                            {medicine.frequency ||
                              "N/A"}
                          </p>

                          <p className="mt-1">
                            <span className="font-semibold">
                              Duration:
                            </span>{" "}
                            {medicine.duration ||
                              "N/A"}
                          </p>

                        </div>

                      </div>

                      {medicine.instructions && (
                        <div className="mt-3 pt-3 border-t border-slate-200">

                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Instructions
                          </p>

                          <p className="mt-1 text-sm text-slate-600">
                            {medicine.instructions}
                          </p>

                        </div>
                      )}

                    </div>
                  )
                )}

              </div>

            </HistorySection>
          )}

        {/* Lab Results */}

        {Array.isArray(
          record.labResults
        ) &&
          record.labResults.length > 0 && (
            <HistorySection
              icon={<FaFlask />}
              title="Lab Results"
            >

              <div className="overflow-x-auto">

                <div className="min-w-[600px] border border-slate-200 rounded-xl overflow-hidden">

                  <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-200">

                    <div className="p-3 text-xs font-semibold uppercase text-slate-400">
                      Test
                    </div>

                    <div className="p-3 text-xs font-semibold uppercase text-slate-400">
                      Result
                    </div>

                    <div className="p-3 text-xs font-semibold uppercase text-slate-400">
                      Normal Range
                    </div>

                    <div className="p-3 text-xs font-semibold uppercase text-slate-400">
                      Notes
                    </div>

                  </div>

                  {record.labResults.map(
                    (lab, index) => (
                      <div
                        key={lab._id || index}
                        className="
                          grid
                          grid-cols-4
                          border-b
                          border-slate-100
                          last:border-b-0
                        "
                      >

                        <div className="p-3 text-sm font-semibold text-slate-800">
                          {lab.testName ||
                            "N/A"}
                        </div>

                        <div className="p-3 text-sm text-slate-700">
                          {lab.result || "N/A"}
                        </div>

                        <div className="p-3 text-sm text-slate-600">
                          {lab.normalRange ||
                            "N/A"}
                        </div>

                        <div className="p-3 text-sm text-slate-600">
                          {lab.notes || "N/A"}
                        </div>

                      </div>
                    )
                  )}

                </div>

              </div>

            </HistorySection>
          )}

        {/* Notes */}

        {record.notes && (
          <HistorySection
            icon={<FaNotesMedical />}
            title="Doctor Notes"
          >
            <div
              className="
                p-4
                rounded-xl
                bg-slate-50
                border
                border-slate-200
              "
            >
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                {record.notes}
              </p>
            </div>
          </HistorySection>
        )}

        {/* Record Information */}

        <div
          className="
            pt-4
            border-t
            border-slate-200
            flex
            flex-col
            sm:flex-row
            sm:items-center
            sm:justify-between
            gap-2
          "
        >

          <p className="text-xs text-slate-400">
            Record date:{" "}
            {formatDateTime(record.recordDate)}
          </p>

          <span
            className="
              inline-flex
              w-fit
              px-3
              py-1
              rounded-full
              bg-emerald-100
              text-emerald-700
              text-xs
              font-semibold
            "
          >
            {record.status || "Active"}
          </span>

        </div>

      </div>
    </article>
  );
}

// =====================================================
// History Section
// =====================================================

function HistorySection({
  icon,
  title,
  children,
}) {
  return (
    <section>

      <div className="flex items-center gap-2 mb-3">

        <div
          className="
            w-8
            h-8
            rounded-lg
            bg-blue-50
            text-blue-600
            flex
            items-center
            justify-center
            text-sm
          "
        >
          {icon}
        </div>

        <h4 className="font-bold text-slate-900">
          {title}
        </h4>

      </div>

      {children}

    </section>
  );
}