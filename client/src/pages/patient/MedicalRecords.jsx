import { useEffect, useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaChevronRight,
  FaClipboardList,
  FaFileMedical,
  FaFlask,
  FaHeartbeat,
  FaNotesMedical,
  FaPills,
  FaStethoscope,
  FaTimes,
  FaUserMd,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import {
  getMyMedicalRecords,
  getMyMedicalRecordById,
} from "../../services/patientService";

export default function MedicalRecords() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  // =====================================================
  // Fetch Medical Records
  // =====================================================

  const fetchRecords = async () => {
    try {
      setLoading(true);

      const response = await getMyMedicalRecords();

      setRecords(response.records || []);
    } catch (error) {
      console.error(
        "Failed to fetch medical records:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to load medical records"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // =====================================================
  // View Record Details
  // =====================================================

  const handleViewRecord = async (id) => {
    try {
      setLoadingDetails(true);

      const response =
        await getMyMedicalRecordById(id);

      setSelectedRecord(response.record);
    } catch (error) {
      console.error(
        "Failed to fetch medical record:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to load medical record"
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  // =====================================================
  // Close Details
  // =====================================================

  const closeDetails = () => {
    setSelectedRecord(null);
  };

  // =====================================================
  // Format Date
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
  // Doctor Name
  // =====================================================

  const getDoctorName = (doctor) => {
    if (!doctor) return "Doctor";

    if (doctor.name) {
      return doctor.name.startsWith("Dr.")
        ? doctor.name
        : `Dr. ${doctor.name}`;
    }

    return "Doctor";
  };

  // =====================================================
  // Search
  // =====================================================

  const filteredRecords = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    if (!search) {
      return records;
    }

    return records.filter((record) => {
      const doctorName =
        getDoctorName(record.doctor).toLowerCase();

      const diagnosis =
        record.diagnosis?.toLowerCase() || "";

      const symptoms =
        record.symptoms?.toLowerCase() || "";

      const recordType =
        record.recordType?.toLowerCase() || "";

      const department =
        record.doctor?.department?.toLowerCase() ||
        "";

      return (
        doctorName.includes(search) ||
        diagnosis.includes(search) ||
        symptoms.includes(search) ||
        recordType.includes(search) ||
        department.includes(search)
      );
    });
  }, [records, searchTerm]);

  // =====================================================
  // Statistics
  // =====================================================

  const consultationCount = records.filter(
    (record) =>
      record.recordType === "Consultation"
  ).length;

  const prescriptionCount = records.filter(
    (record) =>
      record.recordType === "Prescription" ||
      (Array.isArray(record.prescriptions) &&
        record.prescriptions.length > 0)
  ).length;

  const labReportCount = records.filter(
    (record) =>
      record.recordType === "Lab Report" ||
      (Array.isArray(record.labResults) &&
        record.labResults.length > 0)
  ).length;

  // =====================================================
  // Loading Screen
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100">
        {/* Header */}

        <header className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center text-white text-2xl shadow-sm">
                <FaFileMedical />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-sm text-slate-500">
                  Patient Portal
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />

            <p className="mt-5 text-slate-600 font-medium">
              Loading medical records...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center text-white text-2xl shadow-sm">
                <FaFileMedical />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-sm text-slate-500">
                  Patient Portal
                </p>
              </div>
            </div>

            {/* Dashboard */}

            <button
              onClick={() =>
                navigate("/patient/dashboard")
              }
              className="
                flex
                items-center
                gap-2
                text-blue-600
                hover:text-blue-700
                font-semibold
                transition
              "
            >
              <FaArrowLeft />

              <span className="hidden sm:inline">
                Dashboard
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Back

        <button
          onClick={() =>
            navigate("/patient/dashboard")
          }
          className="
            flex
            items-center
            gap-2
            text-blue-600
            hover:text-blue-700
            font-semibold
            mb-8
            transition
          "
        >
          <FaArrowLeft />

          Back to Dashboard
        </button> */}

        {/* =====================================================
            PAGE HEADER
        ===================================================== */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
          <div>
            <p className="text-blue-600 font-semibold tracking-wide uppercase text-sm">
              Patient Portal
            </p>

            <h2 className="text-4xl sm:text-5xl font-bold text-slate-800 mt-2">
              Medical Records
            </h2>

            <p className="text-lg text-slate-500 mt-3">
              View your medical history, diagnoses,
              prescriptions and lab results.
            </p>
          </div>

          {/* Search */}

          <div className="w-full lg:w-80">
            <div className="relative">
              <FaNotesMedical className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search medical records..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                className="
                  w-full
                  bg-white
                  border
                  border-slate-200
                  rounded-xl
                  pl-11
                  pr-4
                  py-3.5
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                  focus:border-blue-500
                  transition
                "
              />
            </div>
          </div>
        </div>

        {/* =====================================================
            STATISTICS
        ===================================================== */}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total */}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500">
                  Total Records
                </p>

                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {records.length}
                </h3>
              </div>

              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl">
                <FaFileMedical />
              </div>
            </div>
          </div>

          {/* Consultations */}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500">
                  Consultations
                </p>

                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {consultationCount}
                </h3>
              </div>

              <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center text-xl">
                <FaStethoscope />
              </div>
            </div>
          </div>

          {/* Prescriptions */}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500">
                  Prescriptions
                </p>

                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {prescriptionCount}
                </h3>
              </div>

              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center text-xl">
                <FaPills />
              </div>
            </div>
          </div>

          {/* Lab Reports */}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500">
                  Lab Reports
                </p>

                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {labReportCount}
                </h3>
              </div>

              <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-xl">
                <FaFlask />
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {filteredRecords.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-3xl">
              <FaFileMedical />
            </div>

            <h3 className="text-2xl font-bold text-slate-800 mt-5">
              {searchTerm
                ? "No records found"
                : "No medical records yet"}
            </h3>

            <p className="text-slate-500 mt-2 max-w-md mx-auto">
              {searchTerm
                ? "Try searching with a different doctor, diagnosis or record type."
                : "Your medical records will appear here after your consultations."}
            </p>

            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="
                  mt-6
                  px-5
                  py-3
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  rounded-xl
                  font-semibold
                  transition
                "
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          /* =====================================================
             RECORD LIST
          ===================================================== */

          <div className="space-y-5">
            {filteredRecords.map((record) => (
              <div
                key={record._id}
                className="
                  bg-white
                  border
                  border-slate-200
                  rounded-2xl
                  shadow-sm
                  hover:shadow-md
                  transition
                  overflow-hidden
                "
              >
                {/* Record Header */}

                <div className="p-5 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                    {/* Doctor */}

                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl shrink-0">
                        <FaUserMd />
                      </div>

                      <div>
                        <p className="text-sm text-blue-600 font-semibold uppercase tracking-wide">
                          {record.recordType ||
                            "Medical Record"}
                        </p>

                        <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mt-1">
                          {getDoctorName(
                            record.doctor
                          )}
                        </h3>

                        <p className="text-slate-500 mt-1">
                          {record.doctor?.specialization ||
                            record.doctor?.department ||
                            "Medical Department"}
                        </p>
                      </div>
                    </div>

                    {/* Date + Status */}

                    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:items-end">
                      <div className="flex items-center gap-2 text-slate-500">
                        <FaCalendarAlt className="text-blue-600" />

                        <span>
                          {formatDate(
                            record.recordDate
                          )}
                        </span>
                      </div>

                      <span
                        className="
                          inline-flex
                          items-center
                          justify-center
                          px-3
                          py-1.5
                          rounded-full
                          text-sm
                          font-semibold
                          bg-green-100
                          text-green-700
                        "
                      >
                        {record.status ||
                          "Active"}
                      </span>
                    </div>
                  </div>

                  {/* Record Information */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {/* Diagnosis */}

                    <div className="bg-slate-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <FaHeartbeat className="text-red-500" />

                        Diagnosis
                      </div>

                      <p className="font-semibold text-slate-800 mt-2">
                        {record.diagnosis ||
                          "No diagnosis provided"}
                      </p>
                    </div>

                    {/* Symptoms */}

                    <div className="bg-slate-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <FaNotesMedical className="text-purple-500" />

                        Symptoms
                      </div>

                      <p className="font-semibold text-slate-800 mt-2 line-clamp-2">
                        {record.symptoms ||
                          "No symptoms recorded"}
                      </p>
                    </div>
                  </div>

                  {/* Record Summary */}

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6 pt-5 border-t border-slate-100">
                    <div className="flex flex-wrap gap-3">
                      {record.prescriptions?.length >
                        0 && (
                        <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-50 text-purple-700 text-sm font-medium">
                          <FaPills />
                          {record.prescriptions.length}{" "}
                          Prescription
                          {record.prescriptions.length >
                          1
                            ? "s"
                            : ""}
                        </span>
                      )}

                      {record.labResults?.length >
                        0 && (
                        <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-50 text-orange-700 text-sm font-medium">
                          <FaFlask />
                          {record.labResults.length} Lab
                          Result
                          {record.labResults.length > 1
                            ? "s"
                            : ""}
                        </span>
                      )}
                    </div>

                    {/* View Button */}

                    <button
                      onClick={() =>
                        handleViewRecord(
                          record._id
                        )
                      }
                      className="
                        flex
                        items-center
                        justify-center
                        gap-2
                        px-5
                        py-3
                        bg-blue-600
                        hover:bg-blue-700
                        text-white
                        rounded-xl
                        font-semibold
                        transition
                        w-full
                        sm:w-auto
                      "
                    >
                      View Full Record
                      <FaChevronRight />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* =====================================================
          LOADING DETAILS
      ===================================================== */}

      {loadingDetails && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />

            <p className="mt-4 text-slate-600 font-medium">
              Loading medical record...
            </p>
          </div>
        </div>
      )}

      {/* =====================================================
          MEDICAL RECORD DETAILS MODAL
      ===================================================== */}

      {selectedRecord && (
        <div
          className="
            fixed
            inset-0
            z-50
            bg-slate-900/60
            flex
            items-center
            justify-center
            p-3
            sm:p-6
          "
          onClick={closeDetails}
        >
          <div
            className="
              bg-white
              w-full
              max-w-5xl
              max-h-[92vh]
              rounded-2xl
              shadow-2xl
              overflow-hidden
              flex
              flex-col
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            {/* Modal Header */}

            <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-5 sm:px-7 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-xl">
                    <FaFileMedical />
                  </div>

                  <div>
                    <p className="text-blue-100 text-sm">
                      Medical Record
                    </p>

                    <h3 className="text-xl sm:text-2xl font-bold">
                      {selectedRecord.recordType ||
                        "Medical Record"}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={closeDetails}
                  className="
                    w-10
                    h-10
                    rounded-lg
                    bg-white/10
                    hover:bg-white/20
                    flex
                    items-center
                    justify-center
                    transition
                  "
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Modal Body */}

            <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
              {/* Doctor Information */}

              <section>
                <h4 className="text-lg font-bold text-slate-800 mb-4">
                  Doctor Information
                </h4>

                <div className="bg-blue-50 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                      <FaUserMd />
                    </div>

                    <div>
                      <h5 className="text-lg font-bold text-slate-800">
                        {getDoctorName(
                          selectedRecord.doctor
                        )}
                      </h5>

                      <p className="text-slate-600 mt-1">
                        {selectedRecord.doctor
                          ?.specialization ||
                          selectedRecord.doctor
                            ?.department ||
                          "Medical Department"}
                      </p>

                      {selectedRecord.doctor
                        ?.qualification && (
                        <p className="text-sm text-slate-500 mt-1">
                          {
                            selectedRecord.doctor
                              .qualification
                          }
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Record Information */}

              <section>
                <h4 className="text-lg font-bold text-slate-800 mb-4">
                  Record Information
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-xl p-4">
                    <p className="text-sm text-slate-500">
                      Record Date
                    </p>

                    <p className="font-semibold text-slate-800 mt-1">
                      {formatDate(
                        selectedRecord.recordDate
                      )}
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4">
                    <p className="text-sm text-slate-500">
                      Record Type
                    </p>

                    <p className="font-semibold text-slate-800 mt-1">
                      {selectedRecord.recordType ||
                        "Consultation"}
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 md:col-span-2">
                    <p className="text-sm text-slate-500">
                      Diagnosis
                    </p>

                    <p className="font-semibold text-slate-800 mt-1">
                      {selectedRecord.diagnosis ||
                        "No diagnosis provided"}
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 md:col-span-2">
                    <p className="text-sm text-slate-500">
                      Symptoms
                    </p>

                    <p className="font-semibold text-slate-800 mt-1 whitespace-pre-wrap">
                      {selectedRecord.symptoms ||
                        "No symptoms recorded"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Prescriptions */}

              {selectedRecord.prescriptions?.length >
                0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <FaPills className="text-purple-600" />

                    <h4 className="text-lg font-bold text-slate-800">
                      Prescriptions
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {selectedRecord.prescriptions.map(
                      (medicine, index) => (
                        <div
                          key={index}
                          className="border border-purple-100 bg-purple-50/50 rounded-xl p-5"
                        >
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                            <div>
                              <h5 className="text-lg font-bold text-slate-800">
                                {medicine.medicineName}
                              </h5>

                              <p className="text-slate-600 mt-1">
                                {medicine.dosage}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <span className="px-3 py-1.5 rounded-lg bg-white text-purple-700 text-sm font-medium">
                                {medicine.frequency}
                              </span>

                              <span className="px-3 py-1.5 rounded-lg bg-white text-purple-700 text-sm font-medium">
                                {medicine.duration}
                              </span>
                            </div>
                          </div>

                          {medicine.instructions && (
                            <div className="mt-4 pt-4 border-t border-purple-100">
                              <p className="text-sm text-slate-500">
                                Instructions
                              </p>

                              <p className="text-slate-700 mt-1">
                                {
                                  medicine.instructions
                                }
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </section>
              )}

              {/* Lab Results */}

              {selectedRecord.labResults?.length >
                0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <FaFlask className="text-orange-600" />

                    <h4 className="text-lg font-bold text-slate-800">
                      Lab Results
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {selectedRecord.labResults.map(
                      (lab, index) => (
                        <div
                          key={index}
                          className="border border-orange-100 bg-orange-50/50 rounded-xl p-5"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-sm text-slate-500">
                                Test
                              </p>

                              <p className="font-bold text-slate-800 mt-1">
                                {lab.testName}
                              </p>
                            </div>

                            <div>
                              <p className="text-sm text-slate-500">
                                Result
                              </p>

                              <p className="font-bold text-slate-800 mt-1">
                                {lab.result}
                              </p>
                            </div>

                            <div>
                              <p className="text-sm text-slate-500">
                                Normal Range
                              </p>

                              <p className="font-semibold text-slate-700 mt-1">
                                {lab.normalRange ||
                                  "Not provided"}
                              </p>
                            </div>
                          </div>

                          {lab.notes && (
                            <div className="mt-4 pt-4 border-t border-orange-100">
                              <p className="text-sm text-slate-500">
                                Notes
                              </p>

                              <p className="text-slate-700 mt-1">
                                {lab.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </section>
              )}

              {/* Doctor Notes */}

              {selectedRecord.notes && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <FaClipboardList className="text-blue-600" />

                    <h4 className="text-lg font-bold text-slate-800">
                      Doctor Notes
                    </h4>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                    <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {selectedRecord.notes}
                    </p>
                  </div>
                </section>
              )}
            </div>

            {/* Modal Footer */}

            <div className="border-t border-slate-200 px-5 sm:px-7 py-4 bg-slate-50 flex justify-end">
              <button
                onClick={closeDetails}
                className="
                  px-6
                  py-3
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  rounded-xl
                  font-semibold
                  transition
                "
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}