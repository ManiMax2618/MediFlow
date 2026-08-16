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
  FaUser,
  FaUserMd,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import {
  getMyDoctorMedicalRecords,
  getDoctorProfile,
} from "../../services/doctorService";

export default function MedicalRecords() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Logged-in doctor information used by the navbar.
  const [doctor, setDoctor] = useState(() => {
    try {
      const savedDoctor = localStorage.getItem("doctor");
      return savedDoctor ? JSON.parse(savedDoctor) : null;
    } catch {
      return null;
    }
  });

  const [selectedRecord, setSelectedRecord] =
    useState(null);

  const [searchTerm, setSearchTerm] =
    useState("");

  // =====================================================
  // Fetch Doctor Medical Records
  // =====================================================

  const fetchRecords = async () => {
    try {
      setLoading(true);

      // Load the latest doctor profile so the navbar always shows
      // the actual logged-in doctor's name and specialization.
      try {
        const profileResponse = await getDoctorProfile();

        const profileDoctor =
          profileResponse?.doctor ||
          profileResponse?.data?.doctor ||
          profileResponse?.data ||
          null;

        if (profileDoctor) {
          setDoctor(profileDoctor);
          localStorage.setItem(
            "doctor",
            JSON.stringify(profileDoctor)
          );
        }
      } catch (profileError) {
        // If the profile request fails, keep using the doctor
        // information already stored during login.
        console.warn(
          "Could not refresh doctor profile:",
          profileError
        );
      }

      const response =
        await getMyDoctorMedicalRecords();

      setRecords(response.records || []);
    } catch (error) {
      console.error(
        "Failed to fetch doctor medical records:",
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
  // Patient Name
  // =====================================================

  const getPatientName = (patient) => {
    if (!patient) {
      return "Patient";
    }

    return (
      patient.fullName ||
      patient.name ||
      "Patient"
    );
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
      const patientName =
        getPatientName(
          record.patient
        ).toLowerCase();

      const patientEmail =
        record.patient?.email?.toLowerCase() ||
        "";

      const patientPhone =
        record.patient?.phone?.toLowerCase() ||
        "";

      const diagnosis =
        record.diagnosis?.toLowerCase() ||
        "";

      const symptoms =
        record.symptoms?.toLowerCase() ||
        "";

      const recordType =
        record.recordType?.toLowerCase() ||
        "";

      return (
        patientName.includes(search) ||
        patientEmail.includes(search) ||
        patientPhone.includes(search) ||
        diagnosis.includes(search) ||
        symptoms.includes(search) ||
        recordType.includes(search)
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

  const patientCount = new Set(
    records
      .map(
        (record) =>
          record.patient?._id
      )
      .filter(Boolean)
  ).size;

  // =====================================================
  // Loading Screen
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100">

        {/* Header */}

        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">

              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-2xl text-white shadow-sm">
                <FaFileMedical />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-sm text-slate-500">
                  Doctor Portal
                </p>
              </div>

            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-col items-center justify-center">

            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />

            <p className="mt-5 font-medium text-slate-600">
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
          DOCTOR NAVBAR
      ===================================================== */}

      <header className="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white">

        <div className="w-full px-4 sm:px-6 lg:px-8">

          <div className="flex min-h-[72px] items-center justify-between gap-4 py-2.5">

            {/* Logo */}

            <button
              type="button"
              onClick={() =>
                navigate("/doctor/dashboard")
              }
              className="flex shrink-0 items-center gap-3"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm sm:h-12 sm:w-12">
                <FaFileMedical className="text-lg sm:text-xl" />
              </div>

              <div>
                <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
                  MediFlow
                </h1>

                <p className="text-xs text-slate-500 sm:text-sm">
                  Doctor Portal
                </p>
              </div>

            </button>

            {/* Right Side */}

            <div className="flex items-center gap-2 sm:gap-3">

              {/* Logged-in Doctor Name */}

              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  {doctor?.name
                    ? `Dr. ${doctor.name.replace(/^Dr\.\s*/i, "")}`
                    : "Doctor"}
                </p>

                <p className="text-xs text-slate-500">
                  {doctor?.specialization || "Doctor Portal"}
                </p>
              </div>

              {/* Profile */}

              <button
                type="button"
                onClick={() =>
                  navigate("/doctor/profile")
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 transition hover:bg-blue-200 sm:h-11 sm:w-11"
                aria-label="Doctor Profile"
              >
                <FaUserMd />
              </button>

              {/* Logout */}

              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem("doctorToken");
                  localStorage.removeItem("doctor");

                  navigate("/doctor/login", {
                    replace: true,
                  });
                }}
                className="hidden items-center gap-2 rounded-lg px-3 py-2 text-slate-500 transition hover:bg-red-50 hover:text-red-500 sm:flex"
              >
                <span>Logout</span>
              </button>

            </div>

          </div>

        </div>

      </header>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="mx-auto max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8">

        {/* =====================================================
            Back to Dashboard
        ===================================================== */}

        <button
          type="button"
          onClick={() =>
            navigate("/doctor/dashboard")
          }
          className="mb-6 inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700 sm:mb-8"
        >
          <FaArrowLeft />
          <span>Back to Dashboard</span>
        </button>

        {/* =====================================================
            PAGE HEADER
        ===================================================== */}

        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Doctor Portal
            </p>

            <h2 className="mt-2 text-4xl font-bold text-slate-800 sm:text-5xl">
              Medical Records
            </h2>

            <p className="mt-3 text-base text-slate-500 sm:text-lg">
              Review medical records and consultations
              created for your patients.
            </p>

          </div>

          {/* Search */}

          <div className="w-full lg:w-80">

            <div className="relative">

              <FaNotesMedical className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search patient, diagnosis..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target.value
                  )
                }
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-200
                  bg-white
                  py-3.5
                  pl-11
                  pr-4
                  outline-none
                  transition
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-500
                "
              />

            </div>

          </div>

        </div>

        {/* =====================================================
            STATISTICS
        ===================================================== */}

        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          {/* Total Records */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>
                <p className="text-sm text-slate-500">
                  Total Records
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-800">
                  {records.length}
                </h3>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-600">
                <FaFileMedical />
              </div>

            </div>

          </div>

          {/* Consultations */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>
                <p className="text-sm text-slate-500">
                  Consultations
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-800">
                  {consultationCount}
                </h3>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-xl text-green-600">
                <FaStethoscope />
              </div>

            </div>

          </div>

          {/* Patients */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>
                <p className="text-sm text-slate-500">
                  Patients Seen
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-800">
                  {patientCount}
                </h3>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-xl text-purple-600">
                <FaUser />
              </div>

            </div>

          </div>

          {/* Lab Reports */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>
                <p className="text-sm text-slate-500">
                  Lab Reports
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-800">
                  {labReportCount}
                </h3>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-xl text-orange-600">
                <FaFlask />
              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {filteredRecords.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-3xl text-blue-600">
              <FaFileMedical />
            </div>

            <h3 className="mt-5 text-2xl font-bold text-slate-800">
              {searchTerm
                ? "No records found"
                : "No medical records yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-slate-500">
              {searchTerm
                ? "Try searching with a different patient, diagnosis or record type."
                : "Medical records will appear here after you complete consultations with patients."}
            </p>

            {searchTerm && (
              <button
                type="button"
                onClick={() =>
                  setSearchTerm("")
                }
                className="mt-6 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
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

            {filteredRecords.map(
              (record) => (
                <div
                  key={record._id}
                  className="
                    overflow-hidden
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    shadow-sm
                    transition
                    hover:shadow-md
                  "
                >

                  <div className="p-5 sm:p-6">

                    {/* Record Header */}

                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                      {/* Patient */}

                      <div className="flex items-start gap-4">

                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-600">
                          <FaUser />
                        </div>

                        <div>

                          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
                            {record.recordType ||
                              "Medical Record"}
                          </p>

                          <h3 className="mt-1 text-xl font-bold text-slate-800 sm:text-2xl">
                            {getPatientName(
                              record.patient
                            )}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {record.patient
                              ?.email ||
                              "No email available"}
                          </p>

                        </div>

                      </div>

                      {/* Date + Status */}

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end xl:flex-row">

                        <div className="flex items-center gap-2 text-slate-500">

                          <FaCalendarAlt className="text-blue-600" />

                          <span>
                            {formatDate(
                              record.recordDate
                            )}
                          </span>

                        </div>

                        <span className="inline-flex items-center justify-center rounded-full bg-green-100 px-3 py-1.5 text-sm font-semibold text-green-700">
                          {record.status ||
                            "Active"}
                        </span>

                      </div>

                    </div>

                    {/* Patient Information */}

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                      <div className="rounded-xl bg-slate-50 p-4">

                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <FaUserMd className="text-blue-600" />
                          Patient
                        </div>

                        <p className="mt-2 font-semibold text-slate-800">
                          {getPatientName(
                            record.patient
                          )}
                        </p>

                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">

                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <FaHeartbeat className="text-red-500" />
                          Diagnosis
                        </div>

                        <p className="mt-2 line-clamp-2 font-semibold text-slate-800">
                          {record.diagnosis ||
                            "No diagnosis provided"}
                        </p>

                      </div>

                      <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2 lg:col-span-1">

                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <FaNotesMedical className="text-purple-500" />
                          Symptoms
                        </div>

                        <p className="mt-2 line-clamp-2 font-semibold text-slate-800">
                          {record.symptoms ||
                            "No symptoms recorded"}
                        </p>

                      </div>

                    </div>

                    {/* Record Summary */}

                    <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex flex-wrap gap-3">

                        {record.prescriptions
                          ?.length > 0 && (
                          <span className="inline-flex items-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700">
                            <FaPills />

                            {
                              record
                                .prescriptions
                                .length
                            }{" "}
                            Prescription
                            {record
                              .prescriptions
                              .length > 1
                              ? "s"
                              : ""}
                          </span>
                        )}

                        {record.labResults
                          ?.length > 0 && (
                          <span className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-2 text-sm font-medium text-orange-700">
                            <FaFlask />

                            {
                              record
                                .labResults
                                .length
                            }{" "}
                            Lab Result
                            {record
                              .labResults
                              .length > 1
                              ? "s"
                              : ""}
                          </span>
                        )}

                      </div>

                      {/* View */}

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedRecord(
                            record
                          )
                        }
                        className="
                          flex
                          w-full
                          items-center
                          justify-center
                          gap-2
                          rounded-xl
                          bg-blue-600
                          px-5
                          py-3
                          font-semibold
                          text-white
                          transition
                          hover:bg-blue-700
                          sm:w-auto
                        "
                      >
                        View Full Record
                        <FaChevronRight />
                      </button>

                    </div>

                  </div>

                </div>
              )
            )}

          </div>
        )}

      </main>

      {/* =====================================================
          MEDICAL RECORD DETAILS MODAL
      ===================================================== */}

      {selectedRecord && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-slate-900/60
            p-3
            sm:p-6
          "
          onClick={() =>
            setSelectedRecord(null)
          }
        >

          <div
            className="
              flex
              max-h-[92vh]
              w-full
              max-w-5xl
              flex-col
              overflow-hidden
              rounded-2xl
              bg-white
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* Modal Header */}

            <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-5 text-white sm:px-7">

              <div className="flex items-start justify-between gap-4">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-xl">
                    <FaFileMedical />
                  </div>

                  <div>

                    <p className="text-sm text-blue-100">
                      Patient Medical Record
                    </p>

                    <h3 className="text-xl font-bold sm:text-2xl">
                      {getPatientName(
                        selectedRecord.patient
                      )}
                    </h3>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedRecord(null)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"
                  aria-label="Close"
                >
                  <FaTimes />
                </button>

              </div>

            </div>

            {/* Modal Body */}

            <div className="space-y-6 overflow-y-auto p-5 sm:p-7">

              {/* Patient Information */}

              <section>

                <h4 className="mb-4 text-lg font-bold text-slate-800">
                  Patient Information
                </h4>

                <div className="rounded-xl bg-blue-50 p-5">

                  <div className="flex items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                      <FaUser />
                    </div>

                    <div className="min-w-0 flex-1">

                      <h5 className="text-lg font-bold text-slate-800">
                        {getPatientName(
                          selectedRecord.patient
                        )}
                      </h5>

                      <div className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-600 sm:grid-cols-2">

                        <p>
                          <span className="font-semibold">
                            Email:
                          </span>{" "}
                          {selectedRecord
                            .patient?.email ||
                            "N/A"}
                        </p>

                        <p>
                          <span className="font-semibold">
                            Phone:
                          </span>{" "}
                          {selectedRecord
                            .patient?.phone ||
                            "N/A"}
                        </p>

                        <p>
                          <span className="font-semibold">
                            Gender:
                          </span>{" "}
                          {selectedRecord
                            .patient?.gender ||
                            "N/A"}
                        </p>

                        <p>
                          <span className="font-semibold">
                            Blood Group:
                          </span>{" "}
                          {selectedRecord
                            .patient?.bloodGroup ||
                            "N/A"}
                        </p>

                        <p>
                          <span className="font-semibold">
                            Date of Birth:
                          </span>{" "}
                          {selectedRecord
                            .patient
                            ?.dateOfBirth
                            ? formatDate(
                                selectedRecord
                                  .patient
                                  .dateOfBirth
                              )
                            : "N/A"}
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

              </section>

              {/* Record Information */}

              <section>

                <h4 className="mb-4 text-lg font-bold text-slate-800">
                  Record Information
                </h4>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <div className="rounded-xl bg-slate-50 p-4">

                    <p className="text-sm text-slate-500">
                      Record Date
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(
                        selectedRecord.recordDate
                      )}
                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">

                    <p className="text-sm text-slate-500">
                      Record Type
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedRecord
                        .recordType ||
                        "Consultation"}
                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-50 p-4 md:col-span-2">

                    <p className="text-sm text-slate-500">
                      Diagnosis
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedRecord
                        .diagnosis ||
                        "No diagnosis provided"}
                    </p>

                  </div>

                  <div className="rounded-xl bg-slate-50 p-4 md:col-span-2">

                    <p className="text-sm text-slate-500">
                      Symptoms
                    </p>

                    <p className="mt-1 whitespace-pre-wrap font-semibold text-slate-800">
                      {selectedRecord
                        .symptoms ||
                        "No symptoms recorded"}
                    </p>

                  </div>

                </div>

              </section>

              {/* Prescriptions */}

              {selectedRecord
                .prescriptions?.length >
                0 && (
                <section>

                  <div className="mb-4 flex items-center gap-2">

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
                          className="rounded-xl border border-purple-100 bg-purple-50/50 p-5"
                        >

                          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">

                            <div>

                              <h5 className="text-lg font-bold text-slate-800">
                                {medicine
                                  .medicineName ||
                                  "Medicine"}
                              </h5>

                              <p className="mt-1 text-slate-600">
                                {medicine
                                  .dosage ||
                                  "Dosage not provided"}
                              </p>

                            </div>

                            <div className="flex flex-wrap gap-2">

                              <span className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-purple-700">
                                {medicine
                                  .frequency ||
                                  "Frequency not provided"}
                              </span>

                              <span className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-purple-700">
                                {medicine
                                  .duration ||
                                  "Duration not provided"}
                              </span>

                            </div>

                          </div>

                          {medicine
                            .instructions && (
                            <div className="mt-4 border-t border-purple-100 pt-4">

                              <p className="text-sm text-slate-500">
                                Instructions
                              </p>

                              <p className="mt-1 text-slate-700">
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

              {selectedRecord
                .labResults?.length >
                0 && (
                <section>

                  <div className="mb-4 flex items-center gap-2">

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
                          className="rounded-xl border border-orange-100 bg-orange-50/50 p-5"
                        >

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                            <div>
                              <p className="text-sm text-slate-500">
                                Test
                              </p>

                              <p className="mt-1 font-bold text-slate-800">
                                {lab.testName ||
                                  "Test"}
                              </p>
                            </div>

                            <div>
                              <p className="text-sm text-slate-500">
                                Result
                              </p>

                              <p className="mt-1 font-bold text-slate-800">
                                {lab.result ||
                                  "No result"}
                              </p>
                            </div>

                            <div>
                              <p className="text-sm text-slate-500">
                                Normal Range
                              </p>

                              <p className="mt-1 font-semibold text-slate-700">
                                {lab.normalRange ||
                                  "Not provided"}
                              </p>
                            </div>

                          </div>

                          {lab.notes && (
                            <div className="mt-4 border-t border-orange-100 pt-4">

                              <p className="text-sm text-slate-500">
                                Notes
                              </p>

                              <p className="mt-1 text-slate-700">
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

                  <div className="mb-4 flex items-center gap-2">

                    <FaClipboardList className="text-blue-600" />

                    <h4 className="text-lg font-bold text-slate-800">
                      Doctor Notes
                    </h4>

                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

                    <p className="whitespace-pre-wrap leading-relaxed text-slate-700">
                      {selectedRecord.notes}
                    </p>

                  </div>

                </section>
              )}

            </div>

            {/* Footer */}

            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-7">

              <button
                type="button"
                onClick={() =>
                  setSelectedRecord(null)
                }
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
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