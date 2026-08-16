import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaHospital,
  FaCalendarCheck,
  FaClock,
  FaFileMedical,
  FaPills,
  FaFileInvoiceDollar,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaArrowLeft,
  FaEdit,
  FaSave,
  FaTimesCircle,
  FaEnvelope,
  FaPhone,
  FaBirthdayCake,
  FaVenusMars,
  FaMapMarkerAlt,
  FaTint,
} from "react-icons/fa";

import {
  getMyProfile,
  updateMyProfile,
} from "../../services/patientService";

export default function Profile() {
  const navigate = useNavigate();

  // =====================================================
  // State
  // =====================================================

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    bloodGroup: "",
  });

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  // =====================================================
  // Patient Name
  // =====================================================

  const patientName =
    profile?.fullName ||
    formData.fullName ||
    "Patient";

  // =====================================================
  // Fetch Profile
  // =====================================================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyProfile();

        const patient = response?.patient;

        if (!patient) {
          setError("Patient profile not found.");
          return;
        }

        setProfile(patient);

        setFormData({
          fullName: patient.fullName || "",
          email: patient.email || "",
          phone: patient.phone || "",
          dateOfBirth: patient.dateOfBirth
            ? patient.dateOfBirth.split("T")[0]
            : "",
          gender: patient.gender || "",
          address: patient.address || "",
          bloodGroup: patient.bloodGroup || "",
        });
      } catch (err) {
        console.error(
          "Patient profile error:",
          err
        );

        if (err.response?.status === 401) {
          localStorage.removeItem("patientToken");
          localStorage.removeItem("patient");

          navigate("/patient/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Failed to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("patientToken");
    localStorage.removeItem("patient");

    navigate("/patient/login");
  };

  // =====================================================
  // Input Change
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =====================================================
  // Cancel Editing
  // =====================================================

  const handleCancel = () => {
    if (!profile) return;

    setFormData({
      fullName: profile.fullName || "",
      email: profile.email || "",
      phone: profile.phone || "",
      dateOfBirth: profile.dateOfBirth
        ? profile.dateOfBirth.split("T")[0]
        : "",
      gender: profile.gender || "",
      address: profile.address || "",
      bloodGroup: profile.bloodGroup || "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  // =====================================================
  // Save Profile
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response =
        await updateMyProfile(formData);

      const updatedPatient =
        response?.patient;

      if (updatedPatient) {
        setProfile(updatedPatient);

        setFormData({
          fullName:
            updatedPatient.fullName || "",
          email:
            updatedPatient.email || "",
          phone:
            updatedPatient.phone || "",
          dateOfBirth:
            updatedPatient.dateOfBirth
              ? updatedPatient.dateOfBirth.split(
                  "T"
                )[0]
              : "",
          gender:
            updatedPatient.gender || "",
          address:
            updatedPatient.address || "",
          bloodGroup:
            updatedPatient.bloodGroup || "",
        });

        // Update cached patient information
        try {
          const cachedPatient =
            JSON.parse(
              localStorage.getItem("patient") ||
                "{}"
            );

          localStorage.setItem(
            "patient",
            JSON.stringify({
              ...cachedPatient,
              fullName:
                updatedPatient.fullName,
              email:
                updatedPatient.email,
            })
          );
        } catch {
          // Ignore localStorage parsing errors
        }
      }

      setEditing(false);

      setSuccess(
        response?.message ||
          "Profile updated successfully."
      );
    } catch (err) {
      console.error(
        "Update profile error:",
        err
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("patientToken");
        localStorage.removeItem("patient");

        navigate("/patient/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Failed to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // Date Formatter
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
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">

          <div className="w-10 h-10 mx-auto rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />

          <p className="mt-4 text-slate-500">
            Loading your profile...
          </p>

        </div>

      </div>
    );
  }

  // =====================================================
  // Main UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">

        <div className="w-full px-4 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Logo */}

            <Link
              to="/patient/dashboard"
              onClick={() =>
                setMobileMenuOpen(false)
              }
              className="flex items-center gap-3"
            >

              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                <FaHospital size={20} />
              </div>

              <div>

                <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-xs text-slate-500">
                  Patient Portal
                </p>

              </div>

            </Link>

            {/* Desktop User */}

            <div className="hidden md:flex items-center gap-4">

              <div className="text-right">

                <p className="text-sm font-semibold text-slate-800">
                  {patientName}
                </p>

                <p className="text-xs text-slate-500">
                  Patient
                </p>

              </div>

              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <FaUser />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50 transition"
              >
                <FaSignOutAlt />
                Logout
              </button>

            </div>

            {/* Mobile Menu */}

            <button
              type="button"
              onClick={() =>
                setMobileMenuOpen(
                  (prev) => !prev
                )
              }
              className="md:hidden p-3 rounded-xl text-slate-600 hover:bg-slate-100 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <FaTimes size={20} />
              ) : (
                <FaBars size={20} />
              )}
            </button>

          </div>

        </div>

        {/* =================================================
            MOBILE MENU
        ================================================= */}

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">

            <div className="px-4 py-4 space-y-2">

              {/* Patient Information */}

              <div className="flex items-center gap-3 p-3 mb-3 rounded-xl bg-slate-50">

                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FaUser />
                </div>

                <div>

                  <p className="font-semibold text-slate-800">
                    {patientName}
                  </p>

                  <p className="text-xs text-slate-500">
                    Patient
                  </p>

                </div>

              </div>

              {/* Dashboard */}

              <Link
                to="/patient/dashboard"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition"
              >
                <FaHospital />
                Dashboard
              </Link>

              {/* Appointments */}

              <Link
                to="/patient/appointments"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition"
              >
                <FaClock />
                My Appointments
              </Link>

              {/* Medical Records */}

              <Link
                to="/patient/records"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition"
              >
                <FaFileMedical />
                Medical Records
              </Link>

              {/* Prescriptions */}

              <Link
                to="/patient/prescriptions"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition"
              >
                <FaPills />
                Prescriptions
              </Link>

              {/* Billing */}

              <Link
                to="/patient/billing"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition"
              >
                <FaFileInvoiceDollar />
                Billing
              </Link>

              {/* Profile */}

              <Link
                to="/patient/profile"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-blue-600 font-semibold"
              >
                <FaUser />
                My Profile
              </Link>

              {/* Logout */}

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition"
              >
                <FaSignOutAlt />
                Logout
              </button>

            </div>

          </div>
        )}

      </header>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8 lg:py-10">

        <div className="max-w-5xl mx-auto">

          {/* =================================================
              BACK BUTTON
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate("/patient/dashboard")
            }
            className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition"
          >
            <FaArrowLeft />
            Back to Dashboard
          </button>

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="mt-6 mb-8">

            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
              Patient Portal
            </p>

            <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

              <div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800">
                  My Profile
                </h1>

                <p className="mt-2 text-sm sm:text-base text-slate-500">
                  View and manage your personal information.
                </p>

              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setSuccess("");
                    setError("");
                  }}
                  className="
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
                  "
                >
                  <FaEdit />
                  Edit Profile
                </button>
              )}

            </div>

          </div>

          {/* =================================================
              SUCCESS MESSAGE
          ================================================= */}

          {success && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-700">

              <p className="font-medium">
                {success}
              </p>

            </div>
          )}

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">

              <p className="font-medium">
                {error}
              </p>

            </div>
          )}

          {/* =================================================
              PROFILE CARD
          ================================================= */}

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

            {/* Profile Header */}

            <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-5 sm:px-8 py-8">

              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5">

                <div className="w-20 h-20 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-lg text-3xl">
                  <FaUser />
                </div>

                <div className="text-center sm:text-left text-white">

                  <h2 className="text-2xl font-bold">
                    {profile?.fullName || "Patient"}
                  </h2>

                  <p className="mt-1 text-blue-100">
                    {profile?.email || ""}
                  </p>

                  <p className="mt-1 text-sm text-blue-100">
                    Patient Profile
                  </p>

                </div>

              </div>

            </div>

            {/* Profile Form */}

            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-8"
            >

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Full Name */}

                <div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Full Name
                  </label>

                  {editing ? (
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        outline-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaUser className="text-blue-600" />

                      <span className="text-slate-700">
                        {profile?.fullName || "-"}
                      </span>

                    </div>
                  )}

                </div>

                {/* Email */}

                <div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Email Address
                  </label>

                  {editing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        outline-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaEnvelope className="text-blue-600" />

                      <span className="text-slate-700 break-all">
                        {profile?.email || "-"}
                      </span>

                    </div>
                  )}

                </div>

                {/* Phone */}

                <div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Phone Number
                  </label>

                  {editing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        outline-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaPhone className="text-blue-600" />

                      <span className="text-slate-700">
                        {profile?.phone || "-"}
                      </span>

                    </div>
                  )}

                </div>

                {/* Date of Birth */}

                <div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Date of Birth
                  </label>

                  {editing ? (
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      required
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        outline-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaBirthdayCake className="text-blue-600" />

                      <span className="text-slate-700">
                        {formatDate(
                          profile?.dateOfBirth
                        )}
                      </span>

                    </div>
                  )}

                </div>

                {/* Gender */}

                <div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Gender
                  </label>

                  {editing ? (
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        bg-white
                        outline-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    >
                      <option value="">
                        Select gender
                      </option>

                      <option value="Male">
                        Male
                      </option>

                      <option value="Female">
                        Female
                      </option>

                      <option value="Other">
                        Other
                      </option>

                    </select>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaVenusMars className="text-blue-600" />

                      <span className="text-slate-700">
                        {profile?.gender || "-"}
                      </span>

                    </div>
                  )}

                </div>

                {/* Blood Group */}

                <div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Blood Group
                  </label>

                  {editing ? (
                    <select
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleChange}
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        bg-white
                        outline-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    >
                      <option value="">
                        Select blood group
                      </option>

                      <option value="A+">
                        A+
                      </option>

                      <option value="A-">
                        A-
                      </option>

                      <option value="B+">
                        B+
                      </option>

                      <option value="B-">
                        B-
                      </option>

                      <option value="AB+">
                        AB+
                      </option>

                      <option value="AB-">
                        AB-
                      </option>

                      <option value="O+">
                        O+
                      </option>

                      <option value="O-">
                        O-
                      </option>

                    </select>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaTint className="text-red-500" />

                      <span className="text-slate-700">
                        {profile?.bloodGroup || "-"}
                      </span>

                    </div>
                  )}

                </div>

                {/* Address */}

                <div className="md:col-span-2">

                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Address
                  </label>

                  {editing ? (
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      rows={3}
                      className="
                        w-full
                        px-4
                        py-3
                        rounded-xl
                        border
                        border-slate-300
                        outline-none
                        resize-none
                        focus:border-blue-600
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />
                  ) : (
                    <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">

                      <FaMapMarkerAlt className="text-blue-600 mt-1 flex-shrink-0" />

                      <span className="text-slate-700">
                        {profile?.address || "-"}
                      </span>

                    </div>
                  )}

                </div>

              </div>

              {/* =================================================
                  EDIT ACTIONS
              ================================================= */}

              {editing && (
                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      px-5
                      py-3
                      rounded-xl
                      border
                      border-slate-300
                      text-slate-700
                      font-semibold
                      hover:bg-slate-50
                      transition
                      disabled:opacity-50
                    "
                  >
                    <FaTimesCircle />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="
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
                      disabled:opacity-50
                    "
                  >
                    {saving ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FaSave />
                        Save Changes
                      </>
                    )}
                  </button>

                </div>
              )}

            </form>

          </div>

        </div>

      </main>

    </div>
  );
}