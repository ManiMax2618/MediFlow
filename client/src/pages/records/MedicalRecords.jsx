import { useEffect, useState } from "react";
import {
  FaPlus,
  FaSearch,
  FaEye,
  FaEdit,
  FaArchive,
  FaTimes,
  FaFileMedical,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

import {
  getAllMedicalRecords,
  createMedicalRecord,
  updateMedicalRecord,
  archiveMedicalRecord,
} from "../../services/medicalRecordService";

import { getPatients } from "../../services/patientService";
import { getDoctors } from "../../services/doctorService";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function MedicalRecords() {
  // =====================================================
  // Data
  // =====================================================

  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // =====================================================
  // UI
  // =====================================================

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);

  // =====================================================
  // Search
  // =====================================================

  const [search, setSearch] = useState("");

  // =====================================================
  // Form
  // =====================================================

  const initialForm = {
    patient: "",
    doctor: "",
    recordType: "Consultation",
    symptoms: "",
    diagnosis: "",
    notes: "",
    recordDate: new Date()
      .toISOString()
      .split("T")[0],
    prescriptions: [],
    labResults: [],
  };

  const [formData, setFormData] =
    useState(initialForm);

  // =====================================================
  // Load Data
  // =====================================================

  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        recordsResponse,
        patientsResponse,
        doctorsResponse,
      ] = await Promise.all([
        getAllMedicalRecords(),
        getPatients(),
        getDoctors(),
      ]);

      setRecords(
        recordsResponse.records || []
      );

      setPatients(
        patientsResponse.patients ||
          patientsResponse.data ||
          []
      );

      setDoctors(
        doctorsResponse.doctors ||
          doctorsResponse.data ||
          []
      );
    } catch (error) {
      console.error(
        "Medical records loading error:",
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
    fetchData();
  }, []);

  // =====================================================
  // Search
  // =====================================================

  const filteredRecords = records.filter(
    (record) => {
      const searchText =
        search.toLowerCase().trim();

      if (!searchText) return true;

      const patientName =
        record.patient?.fullName || "";

      const doctorName =
        record.doctor?.name || "";

      const diagnosis =
        record.diagnosis || "";

      const recordType =
        record.recordType || "";

      return (
        patientName
          .toLowerCase()
          .includes(searchText) ||
        doctorName
          .toLowerCase()
          .includes(searchText) ||
        diagnosis
          .toLowerCase()
          .includes(searchText) ||
        recordType
          .toLowerCase()
          .includes(searchText)
      );
    }
  );

  // =====================================================
  // Form Change
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // Open Create Modal
  // =====================================================

  const handleOpenCreate = () => {
    setEditingRecord(null);

    setFormData(initialForm);

    setModalOpen(true);
  };

  // =====================================================
  // Open Edit Modal
  // =====================================================

  const handleOpenEdit = (record) => {
    setEditingRecord(record);

    setFormData({
      patient:
        record.patient?._id ||
        record.patient ||
        "",

      doctor:
        record.doctor?._id ||
        record.doctor ||
        "",

      recordType:
        record.recordType ||
        "Consultation",

      symptoms:
        record.symptoms || "",

      diagnosis:
        record.diagnosis || "",

      notes:
        record.notes || "",

      recordDate: record.recordDate
        ? new Date(record.recordDate)
            .toISOString()
            .split("T")[0]
        : new Date()
            .toISOString()
            .split("T")[0],

      prescriptions:
        record.prescriptions || [],

      labResults:
        record.labResults || [],
    });

    setModalOpen(true);
  };

  // =====================================================
  // Close Modal
  // =====================================================

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingRecord(null);
    setFormData(initialForm);
  };

  // =====================================================
  // Add Prescription
  // =====================================================

  const addPrescription = () => {
    setFormData((prev) => ({
      ...prev,
      prescriptions: [
        ...prev.prescriptions,
        {
          medicineName: "",
          dosage: "",
          frequency: "",
          duration: "",
          instructions: "",
        },
      ],
    }));
  };

  // =====================================================
  // Remove Prescription
  // =====================================================

  const removePrescription = (index) => {
    setFormData((prev) => ({
      ...prev,
      prescriptions:
        prev.prescriptions.filter(
          (_, i) => i !== index
        ),
    }));
  };

  // =====================================================
  // Prescription Change
  // =====================================================

  const handlePrescriptionChange = (
    index,
    field,
    value
  ) => {
    setFormData((prev) => ({
      ...prev,
      prescriptions:
        prev.prescriptions.map(
          (item, i) =>
            i === index
              ? {
                  ...item,
                  [field]: value,
                }
              : item
        ),
    }));
  };

  // =====================================================
  // Add Lab Result
  // =====================================================

  const addLabResult = () => {
    setFormData((prev) => ({
      ...prev,
      labResults: [
        ...prev.labResults,
        {
          testName: "",
          result: "",
          normalRange: "",
          notes: "",
        },
      ],
    }));
  };

  // =====================================================
  // Remove Lab Result
  // =====================================================

  const removeLabResult = (index) => {
    setFormData((prev) => ({
      ...prev,
      labResults:
        prev.labResults.filter(
          (_, i) => i !== index
        ),
    }));
  };

  // =====================================================
  // Lab Result Change
  // =====================================================

  const handleLabResultChange = (
    index,
    field,
    value
  ) => {
    setFormData((prev) => ({
      ...prev,
      labResults:
        prev.labResults.map(
          (item, i) =>
            i === index
              ? {
                  ...item,
                  [field]: value,
                }
              : item
        ),
    }));
  };

  // =====================================================
  // Submit
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.patient ||
      !formData.doctor ||
      !formData.diagnosis
    ) {
      toast.error(
        "Patient, doctor and diagnosis are required"
      );

      return;
    }

    try {
      if (editingRecord) {
        await updateMedicalRecord(
          editingRecord._id,
          formData
        );

        toast.success(
          "Medical record updated successfully"
        );
      } else {
        await createMedicalRecord(formData);

        toast.success(
          "Medical record created successfully"
        );
      }

      handleCloseModal();

      await fetchData();
    } catch (error) {
      console.error(
        "Medical record save error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to save medical record"
      );
    }
  };

  // =====================================================
  // Archive
  // =====================================================

  const handleArchive = async (record) => {
    const confirmed = window.confirm(
      `Archive the medical record for ${
        record.patient?.fullName ||
        "this patient"
      }?`
    );

    if (!confirmed) return;

    try {
      await archiveMedicalRecord(
        record._id
      );

      toast.success(
        "Medical record archived successfully"
      );

      await fetchData();
    } catch (error) {
      console.error(
        "Archive medical record error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to archive medical record"
      );
    }
  };

  // =====================================================
  // Format Date
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";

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
  // Render
  // =====================================================

  return (
    <DashboardLayout>
      <div className="space-y-6">

      {/* =================================================
          Header
      ================================================= */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Medical Records
          </h1>

          <p className="mt-1 text-sm sm:text-base text-slate-500">
            Manage and track patient medical records
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-blue-600
            px-5
            py-3
            font-semibold
            text-white
            shadow-sm
            transition
            hover:bg-blue-700
          "
        >
          <FaPlus />
          Add Medical Record
        </button>

      </div>


      {/* =================================================
          Search
      ================================================= */}

      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">

        <div className="relative">

          <FaSearch
            className="
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-slate-400
            "
          />

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search patient, doctor, diagnosis or record type..."
            className="
              w-full
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              py-3
              pl-11
              pr-4
              text-slate-700
              outline-none
              transition
              focus:border-blue-500
              focus:bg-white
              focus:ring-4
              focus:ring-blue-100
            "
          />

        </div>

      </div>


      {/* =================================================
    Medical Records - Responsive List
================================================= */}

<div>

  {/* =========================
      DESKTOP TABLE
  ========================== */}

  <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

    <div className="overflow-x-auto">

      <table className="w-full">

        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Patient
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Doctor
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Type
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Diagnosis
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Date
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status
            </th>

            <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
              Action
            </th>

          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">

          {loading ? (

            <tr>
              <td
                colSpan="7"
                className="px-6 py-12 text-center text-slate-500"
              >
                Loading medical records...
              </td>
            </tr>

          ) : filteredRecords.length === 0 ? (

            <tr>
              <td
                colSpan="7"
                className="px-6 py-12 text-center"
              >

                <FaFileMedical className="mx-auto mb-3 text-4xl text-slate-300" />

                <p className="font-semibold text-slate-600">
                  No medical records found
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Create a medical record to get started.
                </p>

              </td>
            </tr>

          ) : (

            filteredRecords.map((record) => (

              <tr
                key={record._id}
                className="transition hover:bg-slate-50"
              >

                {/* Patient */}

                <td className="px-6 py-5">

                  <p className="font-semibold text-slate-800">
                    {record.patient?.fullName ||
                      "Unknown Patient"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {record.patient?.email || ""}
                  </p>

                </td>


                {/* Doctor */}

                <td className="px-6 py-5">

                  <p className="font-medium text-slate-700">
                    {record.doctor?.name ||
                      "Unknown Doctor"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {record.doctor?.specialization || ""}
                  </p>

                </td>


                {/* Type */}

                <td className="px-6 py-5 text-sm text-slate-600">
                  {record.recordType}
                </td>


                {/* Diagnosis */}

                <td className="px-6 py-5">

                  <p className="max-w-[220px] truncate text-sm font-medium text-slate-700">
                    {record.diagnosis}
                  </p>

                </td>


                {/* Date */}

                <td className="px-6 py-5 text-sm text-slate-600">
                  {formatDate(record.recordDate)}
                </td>


                {/* Status */}

                <td className="px-6 py-5">

                  <span
                    className={`
                      inline-flex
                      rounded-full
                      px-3
                      py-1
                      text-xs
                      font-semibold
                      ${
                        record.status === "Active"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-500"
                      }
                    `}
                  >
                    {record.status}
                  </span>

                </td>


                {/* Actions */}

                <td className="px-6 py-5">

                  <div className="flex items-center justify-end gap-2">

                    {/* View */}

                    <button
                      type="button"
                      onClick={() =>
                        setViewRecord(record)
                      }
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-blue-50
                        text-blue-600
                        transition
                        hover:bg-blue-100
                      "
                      title="View"
                    >
                      <FaEye />
                    </button>


                    {/* Edit */}

                    <button
                      type="button"
                      onClick={() =>
                        handleOpenEdit(record)
                      }
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-amber-50
                        text-amber-600
                        transition
                        hover:bg-amber-100
                      "
                      title="Edit"
                    >
                      <FaEdit />
                    </button>


                    {/* Archive */}

                    {record.status === "Active" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleArchive(record)
                        }
                        className="
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-xl
                          bg-red-50
                          text-red-600
                          transition
                          hover:bg-red-100
                        "
                        title="Archive"
                      >
                        <FaArchive />
                      </button>
                    )}

                  </div>

                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>

  </div>


  {/* =========================
      MOBILE CARDS
  ========================== */}

  <div className="md:hidden space-y-4">

    {loading ? (

      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">

        <p className="text-sm text-slate-500">
          Loading medical records...
        </p>

      </div>

    ) : filteredRecords.length === 0 ? (

      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">

        <FaFileMedical className="mx-auto mb-3 text-4xl text-slate-300" />

        <p className="font-semibold text-slate-600">
          No medical records found
        </p>

        <p className="mt-1 text-sm text-slate-400">
          Create a medical record to get started.
        </p>

      </div>

    ) : (

      filteredRecords.map((record) => (

        <div
          key={record._id}
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-4
            shadow-sm
          "
        >

          {/* =========================
              Card Header
          ========================== */}

          <div className="flex items-start justify-between gap-3">

            <div className="flex min-w-0 items-center gap-3">

              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-blue-50
                  text-blue-600
                "
              >
                <FaFileMedical />
              </div>

              <div className="min-w-0">

                <p className="truncate font-bold text-slate-800">
                  {record.patient?.fullName ||
                    "Unknown Patient"}
                </p>

                <p className="truncate text-xs text-slate-400">
                  {record.patient?.email || ""}
                </p>

              </div>

            </div>


            {/* Status */}

            <span
              className={`
                shrink-0
                rounded-full
                px-3
                py-1
                text-xs
                font-semibold
                ${
                  record.status === "Active"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-slate-100 text-slate-500"
                }
              `}
            >
              {record.status}
            </span>

          </div>


          {/* =========================
              Doctor
          ========================== */}

          <div className="mt-4">

            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Doctor
            </p>

            <p className="mt-1 font-semibold text-slate-700">
              Dr. {record.doctor?.name ||
                "Unknown Doctor"}
            </p>

            {record.doctor?.specialization && (
              <p className="text-xs text-slate-400">
                {record.doctor.specialization}
              </p>
            )}

          </div>


          {/* =========================
              Medical Information
          ========================== */}

          <div
            className="
              mt-4
              grid
              grid-cols-2
              gap-3
            "
          >

            {/* Type */}

            <div
              className="
                rounded-xl
                bg-slate-50
                p-3
              "
            >

              <p className="text-xs text-slate-400">
                Record Type
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {record.recordType}
              </p>

            </div>


            {/* Date */}

            <div
              className="
                rounded-xl
                bg-slate-50
                p-3
              "
            >

              <p className="text-xs text-slate-400">
                Date
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {formatDate(record.recordDate)}
              </p>

            </div>

          </div>


          {/* =========================
              Diagnosis
          ========================== */}

          <div className="mt-4">

            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Diagnosis
            </p>

            <div
              className="
                mt-2
                rounded-xl
                bg-blue-50
                px-3
                py-3
              "
            >

              <p className="text-sm font-semibold text-slate-700">
                {record.diagnosis || "-"}
              </p>

            </div>

          </div>


          {/* =========================
              Actions
          ========================== */}

          <div
            className="
              mt-4
              grid
              grid-cols-2
              gap-2
            "
          >

            {/* View */}

            <button
              type="button"
              onClick={() =>
                setViewRecord(record)
              }
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-blue-50
                px-4
                py-3
                text-sm
                font-semibold
                text-blue-600
                transition
                hover:bg-blue-100
              "
            >
              <FaEye />
              View
            </button>


            {/* Edit */}

            <button
              type="button"
              onClick={() =>
                handleOpenEdit(record)
              }
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-amber-50
                px-4
                py-3
                text-sm
                font-semibold
                text-amber-600
                transition
                hover:bg-amber-100
              "
            >
              <FaEdit />
              Edit
            </button>


            {/* Archive */}

            {record.status === "Active" && (
              <button
                type="button"
                onClick={() =>
                  handleArchive(record)
                }
                className="
                  col-span-2
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-red-50
                  px-4
                  py-3
                  text-sm
                  font-semibold
                  text-red-600
                  transition
                  hover:bg-red-100
                "
              >
                <FaArchive />
                Archive Record
              </button>
            )}

          </div>

        </div>

      ))

    )}

  </div>

</div>


      {/* =================================================
          CREATE / EDIT MODAL
      ================================================= */}

      {modalOpen && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-slate-900/50
            p-4
            backdrop-blur-sm
          "
          onClick={handleCloseModal}
        >

          <div
            className="
              flex
              max-h-[92vh]
              w-full
              max-w-4xl
              flex-col
              overflow-hidden
              rounded-3xl
              bg-white
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* Header */}

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

              <div>

                <h2 className="text-xl font-bold text-slate-800">
                  {editingRecord
                    ? "Edit Medical Record"
                    : "Add Medical Record"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter patient medical information
                </p>

              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-slate-100
                  text-slate-500
                  transition
                  hover:bg-slate-200
                "
              >
                <FaTimes />
              </button>

            </div>


            {/* Form */}

            <form
              onSubmit={handleSubmit}
              className="overflow-y-auto p-6"
            >

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Patient */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Patient *
                  </label>

                  <select
                    name="patient"
                    value={formData.patient}
                    onChange={handleChange}
                    required
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      bg-white
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  >

                    <option value="">
                      Select patient
                    </option>

                    {patients.map(
                      (patient) => (
                        <option
                          key={patient._id}
                          value={patient._id}
                        >
                          {patient.fullName}
                        </option>
                      )
                    )}

                  </select>

                </div>


                {/* Doctor */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Doctor *
                  </label>

                  <select
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    required
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      bg-white
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  >

                    <option value="">
                      Select doctor
                    </option>

                    {doctors.map(
                      (doctor) => (
                        <option
                          key={doctor._id}
                          value={doctor._id}
                        >
                          Dr. {doctor.name}
                        </option>
                      )
                    )}

                  </select>

                </div>


                {/* Record Type */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Record Type
                  </label>

                  <select
                    name="recordType"
                    value={formData.recordType}
                    onChange={handleChange}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      bg-white
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  >

                    <option value="Consultation">
                      Consultation
                    </option>

                    <option value="Diagnosis">
                      Diagnosis
                    </option>

                    <option value="Prescription">
                      Prescription
                    </option>

                    <option value="Lab Report">
                      Lab Report
                    </option>

                    <option value="Follow-up">
                      Follow-up
                    </option>

                    <option value="Emergency">
                      Emergency
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>


                {/* Date */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Record Date
                  </label>

                  <input
                    type="date"
                    name="recordDate"
                    value={formData.recordDate}
                    onChange={handleChange}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>


                {/* Symptoms */}

                <div className="md:col-span-2">

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Symptoms
                  </label>

                  <textarea
                    name="symptoms"
                    value={formData.symptoms}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Enter patient symptoms..."
                    className="
                      w-full
                      resize-none
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>


                {/* Diagnosis */}

                <div className="md:col-span-2">

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Diagnosis *
                  </label>

                  <textarea
                    name="diagnosis"
                    value={formData.diagnosis}
                    onChange={handleChange}
                    required
                    rows="3"
                    placeholder="Enter diagnosis..."
                    className="
                      w-full
                      resize-none
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>


                {/* Notes */}

                <div className="md:col-span-2">

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Doctor Notes
                  </label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Additional notes..."
                    className="
                      w-full
                      resize-none
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>

              </div>


              {/* =================================================
                  Prescriptions
              ================================================= */}

              <div className="mt-8">

                <div className="mb-4 flex items-center justify-between">

                  <div>
                    <h3 className="font-bold text-slate-800">
                      Prescriptions
                    </h3>

                    <p className="text-sm text-slate-500">
                      Add medicines prescribed to the patient
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addPrescription}
                    className="
                      inline-flex
                      items-center
                      gap-2
                      rounded-xl
                      bg-blue-50
                      px-4
                      py-2
                      text-sm
                      font-semibold
                      text-blue-600
                      hover:bg-blue-100
                    "
                  >
                    <FaPlus />
                    Add Medicine
                  </button>

                </div>


                <div className="space-y-4">

                  {formData.prescriptions.map(
                    (medicine, index) => (
                      <div
                        key={index}
                        className="
                          rounded-2xl
                          border
                          border-slate-200
                          bg-slate-50
                          p-4
                        "
                      >

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                          <input
                            value={
                              medicine.medicineName
                            }
                            onChange={(e) =>
                              handlePrescriptionChange(
                                index,
                                "medicineName",
                                e.target.value
                              )
                            }
                            placeholder="Medicine name"
                            required
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              medicine.dosage
                            }
                            onChange={(e) =>
                              handlePrescriptionChange(
                                index,
                                "dosage",
                                e.target.value
                              )
                            }
                            placeholder="Dosage e.g. 500mg"
                            required
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              medicine.frequency
                            }
                            onChange={(e) =>
                              handlePrescriptionChange(
                                index,
                                "frequency",
                                e.target.value
                              )
                            }
                            placeholder="Frequency e.g. Twice daily"
                            required
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              medicine.duration
                            }
                            onChange={(e) =>
                              handlePrescriptionChange(
                                index,
                                "duration",
                                e.target.value
                              )
                            }
                            placeholder="Duration e.g. 5 days"
                            required
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              medicine.instructions
                            }
                            onChange={(e) =>
                              handlePrescriptionChange(
                                index,
                                "instructions",
                                e.target.value
                              )
                            }
                            placeholder="Instructions"
                            className="
                              md:col-span-2
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removePrescription(
                              index
                            )
                          }
                          className="
                            mt-3
                            text-sm
                            font-semibold
                            text-red-500
                            hover:text-red-600
                          "
                        >
                          Remove medicine
                        </button>

                      </div>
                    )
                  )}

                </div>

              </div>


              {/* =================================================
                  Lab Results
              ================================================= */}

              <div className="mt-8">

                <div className="mb-4 flex items-center justify-between">

                  <div>
                    <h3 className="font-bold text-slate-800">
                      Lab Results
                    </h3>

                    <p className="text-sm text-slate-500">
                      Add laboratory or test results
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addLabResult}
                    className="
                      inline-flex
                      items-center
                      gap-2
                      rounded-xl
                      bg-blue-50
                      px-4
                      py-2
                      text-sm
                      font-semibold
                      text-blue-600
                      hover:bg-blue-100
                    "
                  >
                    <FaPlus />
                    Add Test
                  </button>

                </div>


                <div className="space-y-4">

                  {formData.labResults.map(
                    (lab, index) => (
                      <div
                        key={index}
                        className="
                          rounded-2xl
                          border
                          border-slate-200
                          bg-slate-50
                          p-4
                        "
                      >

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                          <input
                            value={
                              lab.testName
                            }
                            onChange={(e) =>
                              handleLabResultChange(
                                index,
                                "testName",
                                e.target.value
                              )
                            }
                            placeholder="Test name"
                            required
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              lab.result
                            }
                            onChange={(e) =>
                              handleLabResultChange(
                                index,
                                "result",
                                e.target.value
                              )
                            }
                            placeholder="Result"
                            required
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              lab.normalRange
                            }
                            onChange={(e) =>
                              handleLabResultChange(
                                index,
                                "normalRange",
                                e.target.value
                              )
                            }
                            placeholder="Normal range"
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                          <input
                            value={
                              lab.notes
                            }
                            onChange={(e) =>
                              handleLabResultChange(
                                index,
                                "notes",
                                e.target.value
                              )
                            }
                            placeholder="Notes"
                            className="
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              px-4
                              py-3
                              outline-none
                              focus:border-blue-500
                            "
                          />

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeLabResult(
                              index
                            )
                          }
                          className="
                            mt-3
                            text-sm
                            font-semibold
                            text-red-500
                            hover:text-red-600
                          "
                        >
                          Remove test
                        </button>

                      </div>
                    )
                  )}

                </div>

              </div>


              {/* Footer */}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="
                    rounded-xl
                    border
                    border-slate-300
                    px-5
                    py-3
                    font-semibold
                    text-slate-700
                    hover:bg-slate-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="
                    rounded-xl
                    bg-blue-600
                    px-5
                    py-3
                    font-semibold
                    text-white
                    hover:bg-blue-700
                  "
                >
                  {editingRecord
                    ? "Update Record"
                    : "Create Record"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* =================================================
          VIEW RECORD MODAL
      ================================================= */}

      {viewRecord && (
        <div
          className="
            fixed
            inset-0
            z-[110]
            flex
            items-center
            justify-center
            bg-slate-900/50
            p-4
            backdrop-blur-sm
          "
          onClick={() =>
            setViewRecord(null)
          }
        >

          <div
            className="
              max-h-[90vh]
              w-full
              max-w-3xl
              overflow-y-auto
              rounded-3xl
              bg-white
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* Header */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FaFileMedical size={22} />
                </div>

                <div>

                  <h2 className="text-xl font-bold text-slate-800">
                    Medical Record
                  </h2>

                  <p className="text-sm text-slate-500">
                    {formatDate(
                      viewRecord.recordDate
                    )}
                  </p>

                </div>

              </div>

              <button
                type="button"
                onClick={() =>
                  setViewRecord(null)
                }
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-slate-100
                  text-slate-500
                  hover:bg-slate-200
                "
              >
                <FaTimes />
              </button>

            </div>


            <div className="space-y-6 p-6">

              {/* Patient / Doctor */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Patient
                  </p>

                  <p className="mt-2 font-bold text-slate-800">
                    {viewRecord.patient?.fullName}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {viewRecord.patient?.email}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {viewRecord.patient?.phone}
                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Doctor
                  </p>

                  <p className="mt-2 font-bold text-slate-800">
                    Dr. {viewRecord.doctor?.name}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {viewRecord.doctor?.specialization}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {viewRecord.doctor?.department}
                  </p>

                </div>

              </div>


              {/* Diagnosis */}

              <div>

                <h3 className="font-bold text-slate-800">
                  Diagnosis
                </h3>

                <div className="mt-3 rounded-2xl bg-blue-50 p-5 text-slate-700">
                  {viewRecord.diagnosis}
                </div>

              </div>


              {/* Symptoms */}

              {viewRecord.symptoms && (
                <div>

                  <h3 className="font-bold text-slate-800">
                    Symptoms
                  </h3>

                  <p className="mt-2 text-slate-600">
                    {viewRecord.symptoms}
                  </p>

                </div>
              )}


              {/* Prescriptions */}

              {viewRecord.prescriptions?.length >
                0 && (
                <div>

                  <h3 className="font-bold text-slate-800">
                    Prescriptions
                  </h3>

                  <div className="mt-3 space-y-3">

                    {viewRecord.prescriptions.map(
                      (medicine, index) => (
                        <div
                          key={index}
                          className="
                            rounded-2xl
                            border
                            border-slate-200
                            p-4
                          "
                        >

                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                            <p className="font-bold text-slate-800">
                              {medicine.medicineName}
                            </p>

                            <span className="text-sm font-semibold text-blue-600">
                              {medicine.dosage}
                            </span>

                          </div>

                          <div className="mt-2 flex flex-wrap gap-2">

                            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs text-slate-600">
                              {medicine.frequency}
                            </span>

                            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs text-slate-600">
                              {medicine.duration}
                            </span>

                          </div>

                          {medicine.instructions && (
                            <p className="mt-2 text-sm text-slate-500">
                              {medicine.instructions}
                            </p>
                          )}

                        </div>
                      )
                    )}

                  </div>

                </div>
              )}


              {/* Lab Results */}

              {viewRecord.labResults?.length >
                0 && (
                <div>

                  <h3 className="font-bold text-slate-800">
                    Lab Results
                  </h3>

                  <div className="mt-3 space-y-3">

                    {viewRecord.labResults.map(
                      (lab, index) => (
                        <div
                          key={index}
                          className="
                            rounded-2xl
                            border
                            border-slate-200
                            p-4
                          "
                        >

                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                            <p className="font-semibold text-slate-800">
                              {lab.testName}
                            </p>

                            <p className="font-bold text-blue-600">
                              {lab.result}
                            </p>

                          </div>

                          {lab.normalRange && (
                            <p className="mt-2 text-sm text-slate-500">
                              Normal range:{" "}
                              {lab.normalRange}
                            </p>
                          )}

                          {lab.notes && (
                            <p className="mt-1 text-sm text-slate-500">
                              {lab.notes}
                            </p>
                          )}

                        </div>
                      )
                    )}

                  </div>

                </div>
              )}


              {/* Notes */}

              {viewRecord.notes && (
                <div>

                  <h3 className="font-bold text-slate-800">
                    Doctor Notes
                  </h3>

                  <div className="mt-3 rounded-2xl bg-slate-50 p-5 text-slate-600">
                    {viewRecord.notes}
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>
      )}

      </div>
    </DashboardLayout>
  );
}