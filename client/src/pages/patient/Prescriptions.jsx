import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaArrowLeft,
  FaMagnifyingGlass,
  FaPills,
  FaUserDoctor,
  FaCalendarDays,
  FaClock,
  FaEye,
  FaXmark,
  FaNotesMedical,
} from "react-icons/fa6";

import { getMyPrescriptions } from "../../services/patientMedicalRecordService";
import PatientNavbar from "../../components/patient/PatientNavbar";

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // Fetch Prescriptions
  // =====================================================

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyPrescriptions();

        setPrescriptions(data?.prescriptions || []);
      } catch (err) {
        console.error("Fetch prescriptions error:", err);

        setError(
          err?.response?.data?.message ||
            "Failed to load prescriptions."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, []);

  // =====================================================
  // Search
  // =====================================================

  const filteredPrescriptions = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return prescriptions;
    }

    return prescriptions.filter((prescription) => {
      const medicineName =
        prescription.medicineName?.toLowerCase() || "";

      const dosage =
        prescription.dosage?.toLowerCase() || "";

      const frequency =
        prescription.frequency?.toLowerCase() || "";

      const duration =
        prescription.duration?.toLowerCase() || "";

      const diagnosis =
        prescription.diagnosis?.toLowerCase() || "";

      const doctorName =
        prescription.doctor?.name?.toLowerCase() || "";

      return (
        medicineName.includes(value) ||
        dosage.includes(value) ||
        frequency.includes(value) ||
        duration.includes(value) ||
        diagnosis.includes(value) ||
        doctorName.includes(value)
      );
    });
  }, [prescriptions, search]);

  // =====================================================
  // Date Formatter
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // Doctor Name
  // =====================================================

  const getDoctorName = (doctor) => {
    if (!doctor) {
      return "Doctor";
    }

    if (doctor.name) {
      return doctor.name.startsWith("Dr.")
        ? doctor.name
        : `Dr. ${doctor.name}`;
    }

    return "Doctor";
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex min-h-[88px] max-w-[1600px] items-center justify-between px-4 md:px-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-xl text-white shadow-sm md:h-14 md:w-14 md:text-2xl">
                <FaNotesMedical />
              </div>

              <div>
                <h1 className="text-xl font-bold text-slate-800 md:text-2xl">
                  MediFlow
                </h1>

                <p className="text-xs text-slate-500 md:text-sm">
                  Patient Portal
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-10 md:px-10">
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

              <p className="text-lg font-medium text-slate-700">
                Loading prescriptions...
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // Main UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <PatientNavbar showBackToDashboard={true} />

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-10">

        {/* Back

        <Link
          to="/patient/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-base font-semibold text-blue-600 transition hover:text-blue-700"
        >
          <FaArrowLeft />
          Back to Dashboard
        </Link> */}

        {/* =====================================================
            PAGE TITLE
        ===================================================== */}

        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-blue-600">
            Patient Portal
          </p>

          <h2 className="text-3xl font-bold text-slate-800 md:text-5xl">
            Prescriptions
          </h2>

          <p className="mt-2 text-base text-slate-500 md:text-lg">
            View your prescribed medicines, dosage and instructions.
          </p>
        </div>

        {/* =====================================================
            SEARCH
        ===================================================== */}

        <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="relative">

            <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine, doctor, diagnosis..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />

          </div>
        </div>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="mb-7 rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="font-semibold text-red-700">
              {error}
            </p>
          </div>
        )}

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {!error && filteredPrescriptions.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-2xl text-purple-600">
              <FaPills />
            </div>

            <h3 className="text-xl font-bold text-slate-800">
              {search
                ? "No prescriptions found"
                : "No prescriptions available"}
            </h3>

            <p className="mt-2 text-slate-500">
              {search
                ? "Try searching with another medicine or doctor name."
                : "Your prescribed medicines will appear here."}
            </p>
          </div>
        )}

        {/* =====================================================
            PRESCRIPTIONS
            IMPORTANT:
            Full width on desktop
        ===================================================== */}

        <div className="space-y-6">

          {filteredPrescriptions.map((prescription, index) => (
            <div
              key={
                prescription._id ||
                `${prescription.recordId}-${index}`
              }
              className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >

              {/* =================================================
                  CARD HEADER
              ================================================= */}

              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">

                <div className="flex min-w-0 items-center gap-4">

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-xl text-purple-600">
                    <FaPills />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-xl font-bold text-slate-800 md:text-2xl">
                      {prescription.medicineName || "Medicine"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500 md:text-base">
                      {prescription.dosage ||
                        "Dosage not specified"}
                    </p>
                  </div>
                </div>

                <span className="w-fit shrink-0 rounded-full bg-green-100 px-4 py-1.5 text-sm font-semibold text-green-700">
                  Active
                </span>

              </div>

              {/* =================================================
                  MAIN CARD CONTENT
              ================================================= */}

              <div className="p-5 md:p-6">

                {/* Doctor + Frequency + Duration */}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                  {/* Doctor */}

                  <div className="rounded-xl bg-blue-50 p-5">

                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <FaUserDoctor />
                      </div>

                      <div className="min-w-0">

                        <p className="text-xs font-medium uppercase tracking-wide text-blue-500">
                          Prescribed By
                        </p>

                        <p className="mt-1 truncate font-semibold text-slate-800">
                          {getDoctorName(
                            prescription.doctor
                          )}
                        </p>

                        {prescription.doctor
                          ?.specialization && (
                          <p className="mt-1 text-xs text-slate-500">
                            {
                              prescription.doctor
                                .specialization
                            }
                          </p>
                        )}

                      </div>

                    </div>

                  </div>

                  {/* Frequency */}

                  <div className="rounded-xl bg-slate-50 p-5">

                    <p className="text-xs font-medium text-slate-400">
                      Frequency
                    </p>

                    <p className="mt-2 text-lg font-semibold text-slate-800">
                      {prescription.frequency || "N/A"}
                    </p>

                  </div>

                  {/* Duration */}

                  <div className="rounded-xl bg-slate-50 p-5">

                    <p className="text-xs font-medium text-slate-400">
                      Duration
                    </p>

                    <p className="mt-2 text-lg font-semibold text-slate-800">
                      {prescription.duration || "N/A"}
                    </p>

                  </div>

                </div>

                {/* =================================================
                    DIAGNOSIS
                ================================================= */}

                {prescription.diagnosis && (
                  <div className="mt-5">

                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                      Diagnosis
                    </p>

                    <div className="rounded-xl bg-blue-50 p-4 font-medium text-blue-900">
                      {prescription.diagnosis}
                    </div>

                  </div>
                )}

                {/* =================================================
                    INSTRUCTIONS
                ================================================= */}

                {prescription.instructions && (
                  <div className="mt-5 rounded-xl bg-amber-50 p-4">

                    <div className="mb-2 flex items-center gap-2">

                      <FaClock className="text-amber-600" />

                      <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                        Instructions
                      </p>

                    </div>

                    <p className="leading-6 text-amber-900">
                      {prescription.instructions}
                    </p>

                  </div>
                )}

                {/* =================================================
                    DATE + VIEW
                ================================================= */}

                <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex items-center gap-2 text-sm text-slate-500">

                    <FaCalendarDays className="text-blue-500" />

                    <span>
                      Prescribed on{" "}
                      <strong className="text-slate-700">
                        {formatDate(
                          prescription.recordDate
                        )}
                      </strong>
                    </span>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPrescription(
                        prescription
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-6 py-3 font-semibold text-blue-600 transition hover:bg-blue-100 sm:w-auto"
                  >
                    <FaEye />
                    View Prescription
                  </button>

                </div>

              </div>
            </div>
          ))}

        </div>
      </main>

      {/* =====================================================
          PRESCRIPTION MODAL
      ===================================================== */}

      {selectedPrescription && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPrescription(null)}
        >

          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5 md:p-6">

              <div>
                <h3 className="text-xl font-bold text-slate-800 md:text-2xl">
                  Prescription Details
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {formatDate(
                    selectedPrescription.recordDate
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedPrescription(null)
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg text-slate-500 transition hover:bg-slate-200"
              >
                <FaXmark />
              </button>

            </div>

            {/* Modal Content */}

            <div className="space-y-5 p-5 md:p-6">

              {/* Medicine */}

              <div className="rounded-2xl bg-purple-50 p-5">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-xl text-purple-600">
                    <FaPills />
                  </div>

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wide text-purple-600">
                      Medicine
                    </p>

                    <h4 className="mt-1 text-xl font-bold text-slate-800">
                      {selectedPrescription.medicineName ||
                        "Medicine"}
                    </h4>

                    <p className="mt-1 text-slate-600">
                      {selectedPrescription.dosage ||
                        "Dosage not specified"}
                    </p>

                  </div>

                </div>

              </div>

              {/* Doctor */}

              <div className="rounded-2xl bg-blue-50 p-5">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-600">
                    <FaUserDoctor />
                  </div>

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
                      Doctor
                    </p>

                    <h4 className="mt-1 text-lg font-bold text-slate-800">
                      {getDoctorName(
                        selectedPrescription.doctor
                      )}
                    </h4>

                    {selectedPrescription.doctor
                      ?.specialization && (
                      <p className="text-sm text-slate-500">
                        {
                          selectedPrescription.doctor
                            .specialization
                        }
                      </p>
                    )}

                  </div>

                </div>

              </div>

              {/* Frequency / Duration */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-400">
                    Frequency
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {selectedPrescription.frequency ||
                      "N/A"}
                  </p>

                </div>

                <div className="rounded-xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-400">
                    Duration
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {selectedPrescription.duration ||
                      "N/A"}
                  </p>

                </div>

              </div>

              {/* Diagnosis */}

              {selectedPrescription.diagnosis && (
                <div>

                  <h4 className="mb-2 font-bold text-slate-800">
                    Diagnosis
                  </h4>

                  <div className="rounded-xl bg-blue-50 p-4 text-slate-700">
                    {selectedPrescription.diagnosis}
                  </div>

                </div>
              )}

              {/* Instructions */}

              {selectedPrescription.instructions && (
                <div>

                  <h4 className="mb-2 font-bold text-slate-800">
                    Instructions
                  </h4>

                  <div className="rounded-xl bg-amber-50 p-4 leading-6 text-amber-900">
                    {selectedPrescription.instructions}
                  </div>

                </div>
              )}

              {/* Notes */}

              {selectedPrescription.notes && (
                <div>

                  <h4 className="mb-2 font-bold text-slate-800">
                    Doctor Notes
                  </h4>

                  <div className="rounded-xl bg-slate-50 p-4 leading-6 text-slate-700">
                    {selectedPrescription.notes}
                  </div>

                </div>
              )}

              {/* Date */}

              <div className="flex items-center gap-2 text-sm text-slate-500">

                <FaCalendarDays className="text-blue-600" />

                <span>
                  Prescription date:{" "}
                  <strong className="text-slate-700">
                    {formatDate(
                      selectedPrescription.recordDate
                    )}
                  </strong>
                </span>

              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}