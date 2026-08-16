import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaArrowLeft,
  FaHospital,
  FaSave,
} from "react-icons/fa";

import {
  getDoctorById,
  updateDoctor,
} from "../../services/doctorService";

export default function EditDoctor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    department: "",
    experience: "",
    qualification: "",
    availableDays: [],
    availableTime: "",
    status: "Active",
  });

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await getDoctorById(id);
        const doctor = response.doctor;

        setFormData({
          name: doctor.name || "",
          email: doctor.email || "",
          phone: doctor.phone || "",
          specialization: doctor.specialization || "",
          department: doctor.department || "",
          experience: doctor.experience || "",
          qualification: doctor.qualification || "",
          availableDays: doctor.availableDays || [],
          availableTime: doctor.availableTime || "",
          status: doctor.status || "Active",
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load doctor"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDayChange = (day) => {
    setFormData((prev) => {
      const exists = prev.availableDays.includes(day);

      return {
        ...prev,
        availableDays: exists
          ? prev.availableDays.filter(
              (item) => item !== day
            )
          : [...prev.availableDays, day],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      await updateDoctor(id, {
        ...formData,
        experience: Number(formData.experience),
      });

      toast.success("Doctor updated successfully");

      setTimeout(() => {
        navigate("/doctors");
      }, 700);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update doctor"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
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
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="bg-white border-b border-slate-200">

        <div className="max-w-7xl mx-auto px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            <Link
              to="/dashboard"
              className="flex items-center gap-3"
            >
              <div
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-blue-600
                  text-white
                  flex
                  items-center
                  justify-center
                "
              >
                <FaHospital />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  MediFlow
                </h1>

                <p className="text-xs text-slate-500">
                  Management Portal
                </p>
              </div>
            </Link>

            <Link
              to="/doctors"
              className="
                flex
                items-center
                gap-2
                text-blue-600
                font-semibold
                hover:text-blue-700
              "
            >
              <FaArrowLeft />
              <span className="hidden sm:inline">
                Doctors
              </span>
            </Link>

          </div>

        </div>

      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-6 lg:px-8 py-10">

        <div className="mb-8">

          <p className="text-blue-600 font-semibold uppercase tracking-wide">
            Management Portal
          </p>

          <h1 className="mt-2 text-3xl lg:text-4xl font-bold text-slate-900">
            Edit Doctor
          </h1>

          <p className="mt-3 text-slate-600">
            Update doctor information and availability.
          </p>

        </div>

        <form
          onSubmit={handleSubmit}
          className="
            bg-white
            rounded-3xl
            border
            border-slate-200
            shadow-sm
            p-6
            lg:p-8
          "
        >

          {/* Basic Information */}
          <h2 className="text-xl font-bold text-slate-800">
            Basic Information
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">

            <FormField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Dr. John Smith"
              required
            />

            <FormField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="doctor@mediflow.com"
              required
            />

            <FormField
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              required
            />

            <FormField
              label="Specialization"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              placeholder="Cardiologist"
              required
            />

            <FormField
              label="Department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder="Cardiology"
              required
            />

            <FormField
              label="Experience (Years)"
              name="experience"
              type="number"
              value={formData.experience}
              onChange={handleChange}
              placeholder="10"
              min="0"
              required
            />

            <FormField
              label="Qualification"
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
              placeholder="MBBS, MD"
              required
            />

            <div>
              <label className="block mb-2 text-sm font-medium text-slate-700">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  px-4
                  py-3
                  outline-none
                  transition
                  focus:border-blue-600
                  focus:ring-4
                  focus:ring-blue-100
                  bg-white
                "
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

          </div>

          {/* Availability */}
          <div className="mt-10">

            <h2 className="text-xl font-bold text-slate-800">
              Availability
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Select the days when this doctor is available.
            </p>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">

              {days.map((day) => {
                const selected =
                  formData.availableDays.includes(day);

                return (
                  <label
                    key={day}
                    className={`
                      flex
                      items-center
                      gap-2
                      rounded-xl
                      border
                      px-4
                      py-3
                      cursor-pointer
                      transition
                      ${
                        selected
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 hover:border-blue-300"
                      }
                    `}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        handleDayChange(day)
                      }
                      className="accent-blue-600"
                    />

                    <span className="text-sm font-medium">
                      {day}
                    </span>
                  </label>
                );
              })}

            </div>

            <div className="mt-5">

              <label className="block mb-2 text-sm font-medium text-slate-700">
                Available Time
              </label>

              <input
                type="text"
                name="availableTime"
                value={formData.availableTime}
                onChange={handleChange}
                placeholder="09:00 AM - 01:00 PM"
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  px-4
                  py-3
                  outline-none
                  transition
                  focus:border-blue-600
                  focus:ring-4
                  focus:ring-blue-100
                "
                required
              />

            </div>

          </div>

          {/* Buttons */}
          <div className="mt-10 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">

            <Link
              to="/doctors"
              className="
                px-6
                py-3
                rounded-xl
                border
                border-slate-300
                text-slate-700
                font-semibold
                text-center
                hover:bg-slate-50
                transition
              "
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="
                px-6
                py-3
                rounded-xl
                bg-blue-600
                hover:bg-blue-700
                disabled:opacity-60
                disabled:cursor-not-allowed
                text-white
                font-semibold
                flex
                items-center
                justify-center
                gap-2
                transition
              "
            >
              <FaSave />

              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </main>

    </div>
  );
}

function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  min,
}) {
  return (
    <div>

      <label className="block mb-2 text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        className="
          w-full
          rounded-xl
          border
          border-slate-300
          px-4
          py-3
          outline-none
          transition
          focus:border-blue-600
          focus:ring-4
          focus:ring-blue-100
        "
      />

    </div>
  );
}