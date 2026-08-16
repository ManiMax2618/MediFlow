import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaArrowLeft,
  FaHospital,
  FaPlus,
} from "react-icons/fa";

import { addDoctor } from "../../services/doctorService";

export default function AddDoctor() {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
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

  // =============================
  // Handle Input Change
  // =============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =============================
  // Handle Available Days
  // =============================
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

  // =============================
  // Submit
  // =============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 6) {
      toast.error(
        "Password must be at least 6 characters"
      );
      return;
    }

    if (formData.availableDays.length === 0) {
      toast.error(
        "Please select at least one available day"
      );
      return;
    }

    try {
      setSaving(true);

      const doctorData = {
        ...formData,
        experience: Number(formData.experience),
      };

      const response = await addDoctor(doctorData);

      toast.success(
        response.message ||
          "Doctor added successfully"
      );

      setTimeout(() => {
        navigate("/doctors");
      }, 700);
    } catch (error) {
      console.error(
        "Add doctor error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to add doctor"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="bg-white border-b border-slate-200">

        <div className="max-w-7xl mx-auto px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Logo */}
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

            {/* Back */}
            <Link
              to="/doctors"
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
                Doctors
              </span>
            </Link>

          </div>

        </div>

      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-6 lg:px-8 py-10">

        {/* Heading */}
        <div className="mb-8">

          <p className="text-blue-600 font-semibold uppercase tracking-wide">
            Management Portal
          </p>

          <h1 className="mt-2 text-3xl lg:text-4xl font-bold text-slate-900">
            Add Doctor
          </h1>

          <p className="mt-3 text-slate-600">
            Add a new doctor to the MediFlow management
            system.
          </p>

        </div>

        {/* Form */}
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

            {/* Name */}
            <FormField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Dr. John Smith"
              required
            />

            {/* Email */}
            <FormField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="doctor@mediflow.com"
              required
            />

            {/* Password */}
            <FormField
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create doctor password"
              required
            />

            {/* Phone */}
            <FormField
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              required
            />

            {/* Specialization */}
            <FormField
              label="Specialization"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              placeholder="Cardiologist"
              required
            />

            {/* Department */}
            <FormField
              label="Department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder="Cardiology"
              required
            />

            {/* Experience */}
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

            {/* Qualification */}
            <FormField
              label="Qualification"
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
              placeholder="MBBS, MD Cardiology"
              required
            />

            {/* Status */}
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
                  bg-white
                  px-4
                  py-3
                  outline-none
                  transition
                  focus:border-blue-600
                  focus:ring-4
                  focus:ring-blue-100
                "
              >
                <option value="Active">
                  Active
                </option>

                <option value="Inactive">
                  Inactive
                </option>
              </select>

            </div>

          </div>

          {/* Availability */}
          <div className="mt-10">

            <h2 className="text-xl font-bold text-slate-800">
              Availability
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Select the days when this doctor is
              available.
            </p>

            {/* Days */}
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

            {/* Available Time */}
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
                required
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
              <FaPlus />

              {saving
                ? "Adding Doctor..."
                : "Add Doctor"}
            </button>

          </div>

        </form>

      </main>

    </div>
  );
}


/* =============================
   Reusable Form Field
============================= */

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