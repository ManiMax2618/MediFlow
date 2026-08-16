import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaHospital,
  FaSignOutAlt,
  FaUserMd,
} from "react-icons/fa";

import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Stethoscope,
  Building2,
  GraduationCap,
  BriefcaseMedical,
  CalendarDays,
  Clock3,
  ShieldCheck,
  Pencil,
  X,
  Save,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getDoctorProfile,
  updateDoctorProfile,
} from "../../services/doctorService";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// =====================================================
// Doctor Name Helper
// Prevents "Dr. Dr. Sarah Johnson"
// =====================================================

const getDisplayDoctorName = (name) => {
  if (!name) return "Doctor";

  const trimmedName = name.trim();

  if (
    trimmedName.toLowerCase().startsWith("dr.")
  ) {
    return trimmedName;
  }

  return `Dr. ${trimmedName}`;
};

// =====================================================
// Doctor Profile
// =====================================================

function DoctorProfile() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    specialization: "",
    department: "",
    experience: "",
    qualification: "",
    availableDays: [],
    availableTime: "",
  });

  // =====================================================
  // Load Doctor Profile
  // =====================================================

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await getDoctorProfile();

      const doctorData = response.doctor;

      setDoctor(doctorData);

      // Keep doctor data synchronized in localStorage
      localStorage.setItem(
        "doctor",
        JSON.stringify(doctorData)
      );

      setFormData({
        name: doctorData.name || "",
        phone: doctorData.phone || "",
        specialization:
          doctorData.specialization || "",
        department:
          doctorData.department || "",
        experience:
          doctorData.experience ?? "",
        qualification:
          doctorData.qualification || "",
        availableDays:
          doctorData.availableDays || [],
        availableTime:
          doctorData.availableTime || "",
      });
    } catch (error) {
      console.error(
        "Fetch doctor profile error:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to load doctor profile"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // Handle Input
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // Handle Available Days
  // =====================================================

  const handleDayChange = (day) => {
    setFormData((previous) => {
      const alreadySelected =
        previous.availableDays.includes(day);

      return {
        ...previous,
        availableDays: alreadySelected
          ? previous.availableDays.filter(
              (item) => item !== day
            )
          : [...previous.availableDays, day],
      };
    });
  };

  // =====================================================
  // Start Editing
  // =====================================================

  const handleEdit = () => {
    setEditing(true);
  };

  // =====================================================
  // Cancel Editing
  // =====================================================

  const handleCancel = () => {
    if (!doctor) return;

    setFormData({
      name: doctor.name || "",
      phone: doctor.phone || "",
      specialization:
        doctor.specialization || "",
      department:
        doctor.department || "",
      experience:
        doctor.experience ?? "",
      qualification:
        doctor.qualification || "",
      availableDays:
        doctor.availableDays || [],
      availableTime:
        doctor.availableTime || "",
    });

    setEditing(false);
  };

  // =====================================================
  // Save Profile
  // =====================================================

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!formData.phone.trim()) {
      toast.error("Phone number is required");
      return;
    }

    if (!formData.specialization.trim()) {
      toast.error("Specialization is required");
      return;
    }

    if (!formData.department.trim()) {
      toast.error("Department is required");
      return;
    }

    if (!formData.qualification.trim()) {
      toast.error("Qualification is required");
      return;
    }

    try {
      setSaving(true);

      const response =
        await updateDoctorProfile({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          specialization:
            formData.specialization.trim(),
          department:
            formData.department.trim(),
          experience:
            Number(formData.experience) || 0,
          qualification:
            formData.qualification.trim(),
          availableDays:
            formData.availableDays,
          availableTime:
            formData.availableTime,
        });

      const updatedDoctor =
        response.doctor;

      setDoctor(updatedDoctor);

      // IMPORTANT:
      // Update localStorage so the Dashboard
      // and other Doctor Portal pages show the
      // latest doctor information.
      localStorage.setItem(
        "doctor",
        JSON.stringify(updatedDoctor)
      );

      setFormData({
        name: updatedDoctor.name || "",
        phone: updatedDoctor.phone || "",
        specialization:
          updatedDoctor.specialization || "",
        department:
          updatedDoctor.department || "",
        experience:
          updatedDoctor.experience ?? "",
        qualification:
          updatedDoctor.qualification || "",
        availableDays:
          updatedDoctor.availableDays || [],
        availableTime:
          updatedDoctor.availableTime || "",
      });

      setEditing(false);

      toast.success(
        "Profile updated successfully"
      );
    } catch (error) {
      console.error(
        "Update doctor profile error:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to update profile"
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
      <div className="min-h-screen bg-slate-50">
        <DoctorNavbar />

        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // No Doctor
  // =====================================================

  if (!doctor) {
    return (
      <div className="min-h-screen bg-slate-50">
        <DoctorNavbar />

        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            Unable to load doctor profile.
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // Main UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50">
      <DoctorNavbar />

      <main className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6 sm:pb-10 sm:pt-28 lg:px-8">
        {/* =================================================
            Back to Dashboard
        ================================================= */}

        <button
        type="button"
        onClick={() =>
            navigate("/doctor/dashboard")
        }
        className="
            mb-6
            inline-flex
            items-center
            gap-2
            text-base
            font-semibold
            text-blue-600
            transition
            hover:text-blue-700
            sm:mb-8
            sm:text-lg
        "
        >
        <ArrowLeft size={21} />
        Back to Dashboard
        </button>

        {/* =================================================
            Page Header
        ================================================= */}

        <div
          className="
            mb-8
            flex
            flex-col
            gap-5
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div>
            <p className="mb-2 text-sm font-bold tracking-wide text-blue-600">
              DOCTOR PORTAL
            </p>

            <h1
              className="
                text-3xl
                font-bold
                tracking-tight
                text-slate-900
                sm:text-4xl
              "
            >
              Doctor Profile
            </h1>

            <p className="mt-3 text-base text-slate-500 sm:text-lg">
              View and manage your professional
              information.
            </p>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={handleEdit}
              className="
                inline-flex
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
                shadow-sm
                transition
                hover:bg-blue-700
                sm:w-auto
                sm:px-6
              "
            >
              <Pencil size={19} />
              Edit Profile
            </button>
          )}
        </div>

        {/* =================================================
            Profile Card
        ================================================= */}

        <form
          onSubmit={handleSave}
          className="
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
          "
        >
          {/* =================================================
              Profile Header
          ================================================= */}

          <div className="border-b border-slate-200 px-5 py-6 sm:px-8 sm:py-8">
            <div
              className="
                flex
                flex-col
                gap-5
                sm:flex-row
                sm:items-center
              "
            >
              <div
                className="
                  flex
                  h-16
                  w-16
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-blue-100
                  text-blue-600
                  sm:h-20
                  sm:w-20
                "
              >
                <User
                  size={32}
                  className="sm:h-10 sm:w-10"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  className="
                    break-words
                    text-2xl
                    font-bold
                    text-slate-900
                    sm:text-2xl
                  "
                >
                  {getDisplayDoctorName(
                    doctor.name
                  )}
                </h2>

                <p className="mt-1 text-base text-slate-500">
                  {doctor.specialization ||
                    "Medical Professional"}
                </p>

                <p className="mt-1 break-all text-sm text-slate-400">
                  Doctor ID: {doctor._id}
                </p>
              </div>

              <div className="self-start sm:self-auto">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                    doctor.status === "Active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  <ShieldCheck size={17} />
                  {doctor.status}
                </span>
              </div>
            </div>
          </div>

          {/* =================================================
              Professional Information
          ================================================= */}

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <h3 className="mb-6 text-xl font-bold text-slate-900">
              Professional Information
            </h3>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Name */}

              <ProfileField
                icon={<User size={20} />}
                label="Full Name"
                name="name"
                value={formData.name}
                editing={editing}
                onChange={handleChange}
              />

              {/* Email */}

              <ProfileDisplay
                icon={<Mail size={20} />}
                label="Email"
                value={doctor.email}
              />

              {/* Phone */}

              <ProfileField
                icon={<Phone size={20} />}
                label="Phone"
                name="phone"
                value={formData.phone}
                editing={editing}
                onChange={handleChange}
              />

              {/* Specialization */}

              <ProfileField
                icon={<Stethoscope size={20} />}
                label="Specialization"
                name="specialization"
                value={
                  formData.specialization
                }
                editing={editing}
                onChange={handleChange}
              />

              {/* Department */}

              <ProfileField
                icon={<Building2 size={20} />}
                label="Department"
                name="department"
                value={formData.department}
                editing={editing}
                onChange={handleChange}
              />

              {/* Qualification */}

              <ProfileField
                icon={<GraduationCap size={20} />}
                label="Qualification"
                name="qualification"
                value={
                  formData.qualification
                }
                editing={editing}
                onChange={handleChange}
              />

              {/* Experience */}

              <ProfileField
                icon={
                  <BriefcaseMedical size={20} />
                }
                label="Experience (Years)"
                name="experience"
                type="number"
                value={formData.experience}
                editing={editing}
                onChange={handleChange}
              />

              {/* Available Time */}

              <ProfileField
                icon={<Clock3 size={20} />}
                label="Available Time"
                name="availableTime"
                value={
                  formData.availableTime
                }
                editing={editing}
                onChange={handleChange}
                placeholder="e.g. 10:00 AM - 5:00 PM"
              />
            </div>

            {/* =================================================
                Available Days
            ================================================= */}

            <div className="mt-8">
              <div className="mb-4 flex items-center gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-blue-50
                    text-blue-600
                  "
                >
                  <CalendarDays size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Available Days
                  </h3>

                  <p className="text-sm text-slate-500">
                    Days available for consultations
                  </p>
                </div>
              </div>

              {editing ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                  {DAYS.map((day) => {
                    const selected =
                      formData.availableDays.includes(
                        day
                      );

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          handleDayChange(day)
                        }
                        className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                          selected
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {doctor.availableDays?.length >
                  0 ? (
                    doctor.availableDays.map(
                      (day) => (
                        <span
                          key={day}
                          className="
                            rounded-full
                            bg-blue-50
                            px-4
                            py-2
                            text-sm
                            font-semibold
                            text-blue-700
                          "
                        >
                          {day}
                        </span>
                      )
                    )
                  ) : (
                    <p className="text-slate-500">
                      No availability days specified.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* =================================================
              Edit Actions
          ================================================= */}

          {editing && (
            <div
              className="
                flex
                flex-col-reverse
                gap-3
                border-t
                border-slate-200
                bg-slate-50
                px-5
                py-5
                sm:flex-row
                sm:justify-end
                sm:px-8
              "
            >
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-slate-300
                  bg-white
                  px-6
                  py-3
                  font-semibold
                  text-slate-700
                  transition
                  hover:bg-slate-100
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                <X size={19} />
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
                  rounded-xl
                  bg-blue-600
                  px-6
                  py-3
                  font-semibold
                  text-white
                  transition
                  hover:bg-blue-700
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                <Save size={19} />

                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </main>
    </div>
  );
}

// =====================================================
// Doctor Navbar
// Matches Doctor Dashboard Navbar
// =====================================================

function DoctorNavbar() {
  const navigate = useNavigate();

  // Read the same doctor object used by Dashboard
  const getStoredDoctor = () => {
    try {
      return JSON.parse(
        localStorage.getItem("doctor") || "{}"
      );
    } catch {
      return {};
    }
  };

  const doctor = getStoredDoctor();

  const doctorName = doctor.name || "Doctor";

  const doctorSpecialization =
    doctor.specialization ||
    "Medical Professional";

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("doctorToken");
    localStorage.removeItem("doctor");

    // Remove old doctor-specific keys too
    localStorage.removeItem("doctorName");
    localStorage.removeItem(
      "doctorSpecialization"
    );
    localStorage.removeItem("doctorDepartment");

    navigate("/doctor/login", {
      replace: true,
    });
  };

  return (
    <header
      className="
        fixed
        left-0
        right-0
        top-0
        z-50
        border-b
        border-slate-200
        bg-white
      "
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div
          className="
            flex
            min-h-20
            items-center
            justify-between
            gap-4
            py-3
          "
        >
          {/* =================================================
              Logo
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate("/doctor/dashboard")
            }
            className="
              flex
              shrink-0
              cursor-pointer
              items-center
              gap-3
              text-left
            "
            aria-label="Go to Doctor Dashboard"
          >
            <div
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-xl
                bg-blue-600
                text-white
                shadow-sm
                sm:h-12
                sm:w-12
              "
            >
              <FaHospital className="text-lg sm:text-xl" />
            </div>

            <div>
              <h1
                className="
                  text-xl
                  font-bold
                  text-slate-800
                  sm:text-2xl
                "
              >
                MediFlow
              </h1>

              <p className="text-xs text-slate-500 sm:text-sm">
                Doctor Portal
              </p>
            </div>
          </button>

          {/* =================================================
              Desktop Doctor Information
          ================================================= */}

          <div className="hidden items-center gap-4 md:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800">
                {doctorName}
              </p>

              <p className="text-xs text-slate-500">
                {doctorSpecialization}
              </p>
            </div>

            {/* Profile */}

            <button
              type="button"
              onClick={() =>
                navigate("/doctor/profile")
              }
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-full
                bg-blue-100
                text-blue-600
                transition
                hover:bg-blue-200
              "
              aria-label="Doctor Profile"
              title="Doctor Profile"
            >
              <FaUserMd />
            </button>

            {/* Logout */}

            <button
              type="button"
              onClick={handleLogout}
              className="
                flex
                items-center
                gap-2
                rounded-lg
                px-3
                py-2
                text-slate-500
                transition
                hover:bg-red-50
                hover:text-red-500
              "
            >
              <FaSignOutAlt />

              <span>Logout</span>
            </button>
          </div>

          {/* =================================================
              Mobile
          ================================================= */}

          <div className="flex items-center gap-2 md:hidden">
            {/* Profile */}

            <button
              type="button"
              onClick={() =>
                navigate("/doctor/profile")
              }
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                bg-blue-100
                text-blue-600
                transition
                hover:bg-blue-200
              "
              aria-label="Doctor Profile"
              title="Doctor Profile"
            >
              <FaUserMd />
            </button>

            {/* Logout */}

            <button
              type="button"
              onClick={handleLogout}
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                bg-red-50
                text-red-500
                transition
                hover:bg-red-100
              "
              aria-label="Logout"
              title="Logout"
            >
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// =====================================================
// Editable Profile Field
// =====================================================

function ProfileField({
  icon,
  label,
  name,
  value,
  type = "text",
  editing,
  onChange,
  placeholder,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-600">
        {label}
      </label>

      {editing ? (
        <div className="relative">
          <div
            className="
              pointer-events-none
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-blue-600
            "
          >
            {icon}
          </div>

          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            min={
              type === "number"
                ? "0"
                : undefined
            }
            className="
              w-full
              rounded-xl
              border
              border-slate-300
              bg-white
              py-3.5
              pl-12
              pr-4
              text-slate-900
              outline-none
              transition
              focus:border-blue-500
              focus:ring-4
              focus:ring-blue-100
            "
          />
        </div>
      ) : (
        <div
          className="
            flex
            min-h-[54px]
            items-center
            gap-3
            rounded-xl
            border
            border-slate-200
            bg-slate-50
            px-4
          "
        >
          <span className="text-blue-600">
            {icon}
          </span>

          <span className="break-words font-semibold text-slate-800">
            {value || "Not available"}
          </span>
        </div>
      )}
    </div>
  );
}

// =====================================================
// Read-only Profile Field
// =====================================================

function ProfileDisplay({
  icon,
  label,
  value,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-600">
        {label}
      </label>

      <div
        className="
          flex
          min-h-[54px]
          items-center
          gap-3
          rounded-xl
          border
          border-slate-200
          bg-slate-50
          px-4
        "
      >
        <span className="text-blue-600">
          {icon}
        </span>

        <span className="break-all font-semibold text-slate-800">
          {value || "Not available"}
        </span>
      </div>
    </div>
  );
}

export default DoctorProfile;