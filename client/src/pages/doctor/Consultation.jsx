import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaHospital,
  FaSignOutAlt,
  FaUserMd,
  FaArrowLeft,
  FaUser,
  FaCalendarAlt,
  FaClock,
  FaStethoscope,
  FaNotesMedical,
  FaPlus,
  FaTrash,
  FaSave,
  FaPrescriptionBottleAlt,
  FaFlask,
  FaHistory,
} from "react-icons/fa";

import {
  getDoctorAppointments,
  createDoctorConsultation,
  getDoctorPatientHistory,
} from "../../services/doctorService";

export default function Consultation() {
  const navigate = useNavigate();
  const { appointmentId } = useParams();

  const [appointment, setAppointment] =
    useState(null);

  const [patientHistory, setPatientHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // =====================================================
  // Consultation Form
  // =====================================================

  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");

  // =====================================================
  // Prescriptions
  // =====================================================

  const [prescriptions, setPrescriptions] =
    useState([
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
      },
    ]);

  // =====================================================
  // Lab Results
  // =====================================================

  const [labResults, setLabResults] =
    useState([
      {
        testName: "",
        result: "",
        normalRange: "",
        notes: "",
      },
    ]);

  // =====================================================
  // Load Appointment
  // =====================================================

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const response =
          await getDoctorAppointments();

        const foundAppointment =
          response.appointments?.find(
            (item) =>
              item._id === appointmentId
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
          "Fetch consultation appointment error:",
          error
        );

        if (
          error.response?.status === 401
        ) {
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
            "Failed to load appointment"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [appointmentId, navigate]);

  // =====================================================
  // Load Patient Medical History
  // =====================================================

  useEffect(() => {
    const fetchPatientHistory = async () => {
      const patientId =
        appointment?.patient?._id ||
        appointment?.patient?.id;

      if (!patientId) return;

      try {
        setHistoryLoading(true);

        const response = await getDoctorPatientHistory(
          patientId
        );

        const records =
          response?.records ||
          response?.medicalRecords ||
          response?.history ||
          [];

        setPatientHistory(
          Array.isArray(records) ? records : []
        );
      } catch (error) {
        console.error(
          "Fetch patient history error:",
          error
        );

        if (error.response?.status === 401) {
          localStorage.removeItem("doctorToken");
          localStorage.removeItem("doctor");
          navigate("/doctor/login", { replace: true });
          return;
        }

        setPatientHistory([]);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchPatientHistory();
  }, [appointment, navigate]);

  // =====================================================
  // Format Date
  // =====================================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";

    return new Date(
      dateValue
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // History Helpers
  // =====================================================

  const getDoctorName = (record) => {
    if (typeof record?.doctor === "string") {
      return record.doctor;
    }

    return (
      record?.doctor?.name ||
      record?.doctorName ||
      "Doctor"
    );
  };

  const getHistoryDate = (record) =>
    formatDate(
      record?.recordDate ||
        record?.createdAt ||
        record?.date
    );

  // =====================================================
  // Prescription Functions
  // =====================================================

  const addPrescription = () => {
    setPrescriptions((current) => [
      ...current,
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
      },
    ]);
  };

  const removePrescription = (index) => {
    setPrescriptions((current) =>
      current.filter(
        (_, prescriptionIndex) =>
          prescriptionIndex !== index
      )
    );
  };

  const updatePrescription = (
    index,
    field,
    value
  ) => {
    setPrescriptions((current) =>
      current.map((prescription, i) =>
        i === index
          ? {
              ...prescription,
              [field]: value,
            }
          : prescription
      )
    );
  };

  // =====================================================
  // Lab Result Functions
  // =====================================================

  const addLabResult = () => {
    setLabResults((current) => [
      ...current,
      {
        testName: "",
        result: "",
        normalRange: "",
        notes: "",
      },
    ]);
  };

  const removeLabResult = (index) => {
    setLabResults((current) =>
      current.filter(
        (_, labIndex) =>
          labIndex !== index
      )
    );
  };

  const updateLabResult = (
    index,
    field,
    value
  ) => {
    setLabResults((current) =>
      current.map((labResult, i) =>
        i === index
          ? {
              ...labResult,
              [field]: value,
            }
          : labResult
      )
    );
  };

  // =====================================================
  // Save Consultation
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    // -----------------------------------------------
    // Diagnosis validation
    // -----------------------------------------------

    if (!diagnosis.trim()) {
      toast.error("Please enter the diagnosis");
      return;
    }

    // -----------------------------------------------
    // Remove completely empty prescriptions
    // -----------------------------------------------

    const filledPrescriptions =
      prescriptions.filter(
        (prescription) =>
          prescription.medicineName.trim() ||
          prescription.dosage.trim() ||
          prescription.frequency.trim() ||
          prescription.duration.trim() ||
          prescription.instructions.trim()
      );

    // -----------------------------------------------
    // Validate prescription rows
    // -----------------------------------------------

    for (
      let i = 0;
      i < filledPrescriptions.length;
      i++
    ) {
      const prescription =
        filledPrescriptions[i];

      if (
        !prescription.medicineName.trim() ||
        !prescription.dosage.trim() ||
        !prescription.frequency.trim() ||
        !prescription.duration.trim()
      ) {
        toast.error(
          `Please complete prescription ${i + 1}`
        );

        return;
      }
    }

    // -----------------------------------------------
    // Remove completely empty lab results
    // -----------------------------------------------

    const filledLabResults =
      labResults.filter(
        (labResult) =>
          labResult.testName.trim() ||
          labResult.result.trim() ||
          labResult.normalRange.trim() ||
          labResult.notes.trim()
      );

    // -----------------------------------------------
    // Validate lab result rows
    // -----------------------------------------------

    for (
      let i = 0;
      i < filledLabResults.length;
      i++
    ) {
      const labResult = filledLabResults[i];

      if (
        !labResult.testName.trim() ||
        !labResult.result.trim()
      ) {
        toast.error(
          `Please complete lab test ${i + 1}`
        );

        return;
      }
    }

    try {
      setSaving(true);

      const response =
        await createDoctorConsultation(
          appointmentId,
          {
            symptoms: symptoms.trim(),

            diagnosis: diagnosis.trim(),

            prescriptions:
              filledPrescriptions,

            labResults:
              filledLabResults,

            notes: notes.trim(),

            recordDate: new Date(),
          }
        );

      toast.success(
        response.message ||
          "Consultation saved successfully"
      );

      setTimeout(() => {
        navigate("/doctor/dashboard");
      }, 800);
    } catch (error) {
      console.error(
        "Save consultation error:",
        error
      );

      if (
        error.response?.status === 401
      ) {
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
          "Failed to save consultation"
      );
    } finally {
      setSaving(false);
    }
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
            Loading consultation...
          </p>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return null;
  }

  const patient = appointment.patient;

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

            {/* Back to Patient */}

            <button
              type="button"
              onClick={() =>
                navigate(`/doctor/patient/${appointmentId}`)
              }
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
              <FaArrowLeft />

              <span className="hidden sm:inline">
                Back to Patient
              </span>

              <span className="sm:hidden">
                Back
              </span>
            </button>

          </div>
        </div>
      </header>

      {/* =====================================================
          Main Content
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">

        <div className="mb-6">

          <p className="text-blue-600 text-sm font-semibold uppercase tracking-wide">
            Medical Consultation
          </p>

          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
            Patient Consultation
          </h2>

          <p className="mt-2 text-sm sm:text-base text-slate-500">
            Record the patient's symptoms, diagnosis,
            prescriptions, lab results and consultation
            notes.
          </p>

        </div>

        {/* =====================================================
            Patient / Appointment Summary
        ===================================================== */}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-6">

          <div className="p-5 sm:p-6">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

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
                    flex-shrink-0
                  "
                >
                  <FaUser />
                </div>

                <div className="min-w-0">

                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                    {patient?.fullName ||
                      "Unknown Patient"}
                  </h3>

                  <p className="text-sm text-slate-500 truncate">
                    {patient?.email ||
                      "No email available"}
                  </p>

                </div>

              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                <SummaryItem
                  icon={<FaCalendarAlt />}
                  label="Date"
                  value={formatDate(
                    appointment.date
                  )}
                />

                <SummaryItem
                  icon={<FaClock />}
                  label="Time"
                  value={
                    appointment.time ||
                    "N/A"
                  }
                />

                <SummaryItem
                  icon={<FaStethoscope />}
                  label="Department"
                  value={
                    appointment.department ||
                    "N/A"
                  }
                />

              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            Consultation Form
        ===================================================== */}

        <form onSubmit={handleSubmit}>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div className="xl:col-span-2 space-y-6">

              {/* =================================================
                  Symptoms
              ================================================= */}

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">

                <div className="p-5 sm:p-6">

                  <SectionHeader
                    icon={<FaNotesMedical />}
                    title="Symptoms"
                    description="Record the symptoms reported by the patient."
                  />

                  <textarea
                    value={symptoms}
                    onChange={(event) =>
                      setSymptoms(
                        event.target.value
                      )
                    }
                    placeholder="Enter patient's symptoms..."
                    rows={5}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      text-sm
                      text-slate-700
                      outline-none
                      resize-y
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>

              </section>

              {/* =================================================
                  Diagnosis
              ================================================= */}

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">

                <div className="p-5 sm:p-6">

                  <SectionHeader
                    icon={<FaStethoscope />}
                    title="Diagnosis"
                    description="Enter the doctor's diagnosis."
                    required
                  />

                  <textarea
                    value={diagnosis}
                    onChange={(event) =>
                      setDiagnosis(
                        event.target.value
                      )
                    }
                    placeholder="Enter diagnosis..."
                    rows={5}
                    required
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      text-sm
                      text-slate-700
                      outline-none
                      resize-y
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>

              </section>

              {/* =================================================
                  Prescriptions
              ================================================= */}

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">

                <div className="p-5 sm:p-6">

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                    <SectionHeader
                      icon={
                        <FaPrescriptionBottleAlt />
                      }
                      title="Prescriptions"
                      description="Add medicines prescribed to the patient."
                    />

                    <button
                      type="button"
                      onClick={addPrescription}
                      className="
                        inline-flex
                        items-center
                        justify-center
                        gap-2
                        px-4
                        py-2.5
                        rounded-xl
                        bg-blue-50
                        text-blue-700
                        hover:bg-blue-100
                        transition
                        text-sm
                        font-semibold
                        flex-shrink-0
                      "
                    >
                      <FaPlus />
                      Add Medicine
                    </button>

                  </div>

                  <div className="space-y-5">

                    {prescriptions.map(
                      (
                        prescription,
                        index
                      ) => (
                        <div
                          key={index}
                          className="
                            rounded-2xl
                            border
                            border-slate-200
                            bg-slate-50
                            p-4
                            sm:p-5
                          "
                        >

                          <div className="flex items-center justify-between gap-3 mb-4">

                            <div className="flex items-center gap-2">

                              <div
                                className="
                                  w-8
                                  h-8
                                  rounded-lg
                                  bg-white
                                  text-blue-600
                                  flex
                                  items-center
                                  justify-center
                                  border
                                  border-slate-200
                                "
                              >
                                <FaPrescriptionBottleAlt />
                              </div>

                              <h4 className="font-semibold text-slate-800">
                                Medicine{" "}
                                {index + 1}
                              </h4>

                            </div>

                            {prescriptions.length >
                              1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removePrescription(
                                    index
                                  )
                                }
                                className="
                                  w-9
                                  h-9
                                  rounded-lg
                                  flex
                                  items-center
                                  justify-center
                                  text-red-500
                                  hover:bg-red-100
                                  transition
                                "
                                title="Remove medicine"
                              >
                                <FaTrash />
                              </button>
                            )}

                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <FormInput
                              label="Medicine Name"
                              placeholder="e.g. Paracetamol"
                              value={
                                prescription.medicineName
                              }
                              onChange={(value) =>
                                updatePrescription(
                                  index,
                                  "medicineName",
                                  value
                                )
                              }
                              required
                            />

                            <FormInput
                              label="Dosage"
                              placeholder="e.g. 500 mg"
                              value={
                                prescription.dosage
                              }
                              onChange={(value) =>
                                updatePrescription(
                                  index,
                                  "dosage",
                                  value
                                )
                              }
                              required
                            />

                            <FormInput
                              label="Frequency"
                              placeholder="e.g. Twice daily"
                              value={
                                prescription.frequency
                              }
                              onChange={(value) =>
                                updatePrescription(
                                  index,
                                  "frequency",
                                  value
                                )
                              }
                              required
                            />

                            <FormInput
                              label="Duration"
                              placeholder="e.g. 5 days"
                              value={
                                prescription.duration
                              }
                              onChange={(value) =>
                                updatePrescription(
                                  index,
                                  "duration",
                                  value
                                )
                              }
                              required
                            />

                            <div className="sm:col-span-2">

                              <FormInput
                                label="Instructions"
                                placeholder="e.g. Take after food"
                                value={
                                  prescription.instructions
                                }
                                onChange={(value) =>
                                  updatePrescription(
                                    index,
                                    "instructions",
                                    value
                                  )
                                }
                              />

                            </div>

                          </div>

                        </div>
                      )
                    )}

                  </div>

                </div>

              </section>

              {/* =================================================
                  Lab / Test Results
              ================================================= */}

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">

                <div className="p-5 sm:p-6">

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                    <SectionHeader
                      icon={<FaFlask />}
                      title="Lab / Test Results"
                      description="Add laboratory tests or diagnostic results."
                    />

                    <button
                      type="button"
                      onClick={addLabResult}
                      className="
                        inline-flex
                        items-center
                        justify-center
                        gap-2
                        px-4
                        py-2.5
                        rounded-xl
                        bg-blue-50
                        text-blue-700
                        hover:bg-blue-100
                        transition
                        text-sm
                        font-semibold
                        flex-shrink-0
                      "
                    >
                      <FaPlus />
                      Add Test
                    </button>

                  </div>

                  <div className="space-y-5">

                    {labResults.map(
                      (labResult, index) => (
                        <div
                          key={index}
                          className="
                            rounded-2xl
                            border
                            border-slate-200
                            bg-slate-50
                            p-4
                            sm:p-5
                          "
                        >

                          {/* Test Header */}

                          <div className="flex items-center justify-between gap-3 mb-4">

                            <div className="flex items-center gap-2">

                              <div
                                className="
                                  w-8
                                  h-8
                                  rounded-lg
                                  bg-white
                                  text-blue-600
                                  flex
                                  items-center
                                  justify-center
                                  border
                                  border-slate-200
                                "
                              >
                                <FaFlask />
                              </div>

                              <h4 className="font-semibold text-slate-800">
                                Test{" "}
                                {index + 1}
                              </h4>

                            </div>

                            {labResults.length >
                              1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeLabResult(
                                    index
                                  )
                                }
                                className="
                                  w-9
                                  h-9
                                  rounded-lg
                                  flex
                                  items-center
                                  justify-center
                                  text-red-500
                                  hover:bg-red-100
                                  transition
                                "
                                title="Remove test"
                              >
                                <FaTrash />
                              </button>
                            )}

                          </div>

                          {/* Test Fields */}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <FormInput
                              label="Test Name"
                              placeholder="e.g. Blood Sugar"
                              value={
                                labResult.testName
                              }
                              onChange={(value) =>
                                updateLabResult(
                                  index,
                                  "testName",
                                  value
                                )
                              }
                              required
                            />

                            <FormInput
                              label="Result"
                              placeholder="e.g. 110 mg/dL"
                              value={
                                labResult.result
                              }
                              onChange={(value) =>
                                updateLabResult(
                                  index,
                                  "result",
                                  value
                                )
                              }
                              required
                            />

                            <FormInput
                              label="Normal Range"
                              placeholder="e.g. 70 - 100 mg/dL"
                              value={
                                labResult.normalRange
                              }
                              onChange={(value) =>
                                updateLabResult(
                                  index,
                                  "normalRange",
                                  value
                                )
                              }
                            />

                            <div className="sm:col-span-2">

                              <FormInput
                                label="Notes"
                                placeholder="e.g. Slightly elevated"
                                value={
                                  labResult.notes
                                }
                                onChange={(value) =>
                                  updateLabResult(
                                    index,
                                    "notes",
                                    value
                                  )
                                }
                              />

                            </div>

                          </div>

                        </div>
                      )
                    )}

                  </div>

                </div>

              </section>

              {/* =================================================
                  Doctor Notes
              ================================================= */}

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">

                <div className="p-5 sm:p-6">

                  <SectionHeader
                    icon={<FaNotesMedical />}
                    title="Doctor Notes"
                    description="Add additional notes about the consultation."
                  />

                  <textarea
                    value={notes}
                    onChange={(event) =>
                      setNotes(
                        event.target.value
                      )
                    }
                    placeholder="Enter additional notes..."
                    rows={6}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      px-4
                      py-3
                      text-sm
                      text-slate-700
                      outline-none
                      resize-y
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                    "
                  />

                </div>

              </section>

            </div>

            {/* =================================================
                Right Summary
            ================================================= */}

            <aside className="xl:col-span-1">

              <div className="xl:sticky xl:top-28">

                {/* =================================================
                    Patient Information
                ================================================= */}

                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-6">
                  <div className="p-5 sm:p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                        <FaUser />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Patient Information
                        </h3>
                        <p className="text-sm text-slate-500">
                          Current patient details
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <InfoRow label="Name" value={patient?.fullName || "N/A"} />
                      <InfoRow label="Email" value={patient?.email || "N/A"} />
                      <InfoRow label="Phone" value={patient?.phone || "N/A"} />
                      <InfoRow label="Gender" value={patient?.gender || "N/A"} />
                      <InfoRow label="Blood Group" value={patient?.bloodGroup || "N/A"} />
                      <InfoRow
                        label="Date of Birth"
                        value={formatDate(patient?.dateOfBirth)}
                      />
                    </div>
                  </div>
                </section>

                {/* =================================================
                    Previous Medical History
                ================================================= */}

                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-6 overflow-hidden">
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                          <FaHistory />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            Previous Medical History
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            Review earlier consultations before saving this visit.
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 whitespace-nowrap">
                        {patientHistory.length} record{patientHistory.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    {historyLoading ? (
                      <div className="py-8 text-center">
                        <div className="w-7 h-7 mx-auto border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                        <p className="mt-3 text-sm text-slate-500">
                          Loading history...
                        </p>
                      </div>
                    ) : patientHistory.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                        <FaHistory className="mx-auto text-2xl text-slate-400" />
                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          No previous medical records
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          This may be the patient's first recorded consultation.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[650px] overflow-y-auto pr-1">
                        {patientHistory.map((record, index) => (
                          <div
                            key={record?._id || index}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-bold text-slate-800">
                                  {getHistoryDate(record)}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {getDoctorName(record)}
                                </p>
                              </div>
                              <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                                Previous Visit
                              </span>
                            </div>

                            <div className="mt-4 space-y-3">
                              {record?.diagnosis && (
                                <HistoryItem
                                  label="Diagnosis"
                                  value={record.diagnosis}
                                />
                              )}

                              {record?.symptoms && (
                                <HistoryItem
                                  label="Symptoms"
                                  value={record.symptoms}
                                />
                              )}

                              {Array.isArray(record?.prescriptions) &&
                                record.prescriptions.length > 0 && (
                                  <div>
                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                                      Prescriptions
                                    </p>
                                    <div className="mt-2 space-y-2">
                                      {record.prescriptions.map((medicine, medicineIndex) => (
                                        <div
                                          key={medicine?._id || medicineIndex}
                                          className="rounded-lg bg-white border border-slate-200 p-3"
                                        >
                                          <p className="text-sm font-semibold text-slate-800">
                                            {medicine?.medicineName || "Medicine"}
                                          </p>
                                          <p className="mt-1 text-xs text-slate-500">
                                            {[medicine?.dosage, medicine?.frequency, medicine?.duration]
                                              .filter(Boolean)
                                              .join(" • ") || "Details not available"}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                              {Array.isArray(record?.labResults) &&
                                record.labResults.length > 0 && (
                                  <div>
                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                                      Lab / Test Results
                                    </p>
                                    <div className="mt-2 space-y-2">
                                      {record.labResults.map((lab, labIndex) => (
                                        <div
                                          key={lab?._id || labIndex}
                                          className="rounded-lg bg-white border border-slate-200 p-3"
                                        >
                                          <p className="text-sm font-semibold text-slate-800">
                                            {lab?.testName || "Test"}
                                          </p>
                                          <p className="mt-1 text-xs text-slate-500">
                                            Result: {lab?.result || "N/A"}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                              {record?.notes && (
                                <HistoryItem
                                  label="Doctor Notes"
                                  value={record.notes}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* =================================================
                    Consultation Summary
                ================================================= */}

                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

                  <div className="p-5 sm:p-6">

                    <h3 className="text-lg font-bold text-slate-900">
                      Consultation Summary
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Review before saving.
                    </p>

                    <div className="mt-6 space-y-4">

                      <SummaryRow
                        label="Patient"
                        value={
                          patient?.fullName ||
                          "N/A"
                        }
                      />

                      <SummaryRow
                        label="Appointment"
                        value={formatDate(
                          appointment.date
                        )}
                      />

                      <SummaryRow
                        label="Time"
                        value={
                          appointment.time ||
                          "N/A"
                        }
                      />

                      <SummaryRow
                        label="Department"
                        value={
                          appointment.department ||
                          "N/A"
                        }
                      />

                      <SummaryRow
                        label="Diagnosis"
                        value={
                          diagnosis.trim() ||
                          "Not entered"
                        }
                      />

                      <SummaryRow
                        label="Medicines"
                        value={
                          prescriptions.filter(
                            (item) =>
                              item.medicineName.trim()
                          ).length
                        }
                      />

                      <SummaryRow
                        label="Lab Tests"
                        value={
                          labResults.filter(
                            (item) =>
                              item.testName.trim()
                          ).length
                        }
                      />

                    </div>

                  </div>

                  <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-200">

                    <button
                      type="submit"
                      disabled={saving}
                      className="
                        w-full
                        inline-flex
                        items-center
                        justify-center
                        gap-2
                        px-5
                        py-3
                        rounded-xl
                        bg-blue-600
                        text-white
                        font-semibold
                        hover:bg-blue-700
                        transition
                        disabled:opacity-60
                        disabled:cursor-not-allowed
                      "
                    >

                      {saving ? (
                        <>
                          <span
                            className="
                              w-5
                              h-5
                              border-2
                              border-white
                              border-t-transparent
                              rounded-full
                              animate-spin
                            "
                          />

                          Saving...
                        </>
                      ) : (
                        <>
                          <FaSave />
                          Save Consultation
                        </>
                      )}

                    </button>

                    <p className="mt-3 text-xs text-center text-slate-500 leading-relaxed">
                      Saving the consultation will
                      create a medical record and mark
                      this appointment as completed.
                    </p>

                  </div>

                </section>

              </div>

            </aside>

          </div>

        </form>

      </main>

    </div>
  );
}

// =====================================================
// Summary Item
// =====================================================

function SummaryItem({
  icon,
  label,
  value,
}) {
  return (
    <div
      className="
        min-w-0
        p-3
        rounded-xl
        bg-slate-50
        border
        border-slate-200
      "
    >
      <div className="flex items-center gap-2 text-blue-600">
        {icon}

        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {label}
        </span>
      </div>

      <p className="mt-1 text-sm font-semibold text-slate-800 truncate">
        {value}
      </p>
    </div>
  );
}

// =====================================================
// Section Header
// =====================================================

function SectionHeader({
  icon,
  title,
  description,
  required = false,
}) {
  return (
    <div className="flex items-start gap-3 mb-5">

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
        {icon}
      </div>

      <div>

        <h3 className="text-lg font-bold text-slate-900">
          {title}

          {required && (
            <span className="text-red-500 ml-1">
              *
            </span>
          )}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>

      </div>

    </div>
  );
}

// =====================================================
// Form Input
// =====================================================

function FormInput({
  label,
  placeholder,
  value,
  onChange,
  required = false,
}) {
  return (
    <div>

      <label className="block mb-2 text-sm font-medium text-slate-700">
        {label}

        {required && (
          <span className="text-red-500 ml-1">
            *
          </span>
        )}
      </label>

      <input
        type="text"
        value={value}
        required={required}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          border-slate-300
          bg-white
          px-4
          py-2.5
          text-sm
          text-slate-700
          outline-none
          transition
          placeholder:text-slate-400
          focus:border-blue-600
          focus:ring-4
          focus:ring-blue-100
        "
      />

    </div>
  );
}

// =====================================================
// Info Row
// =====================================================

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-800 text-right break-words max-w-[65%]">
        {value || "N/A"}
      </span>
    </div>
  );
}

// =====================================================
// History Item
// =====================================================

function HistoryItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm leading-6 text-slate-700 whitespace-pre-wrap break-words">
        {value}
      </p>
    </div>
  );
}

// =====================================================
// Summary Row
// =====================================================

function SummaryRow({
  label,
  value,
}) {
  return (
    <div className="flex items-start justify-between gap-4">

      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-800 text-right break-words">
        {value}
      </span>

    </div>
  );
}