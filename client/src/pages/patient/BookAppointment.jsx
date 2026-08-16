import { useEffect, useState } from "react";
import { bookAppointment } from "../../services/appointmentService";
import { getDoctors } from "../../services/doctorService";
import { Link } from "react-router-dom";
import PatientNavbar from "../../components/patient/PatientNavbar";

import {
  FaArrowLeft,
  FaCalendarCheck,
  FaUserMd,
  FaClock,
  FaHospital,
} from "react-icons/fa";



export default function BookAppointment() {
  const [formData, setFormData] = useState({
    department: "",
    doctor: "",
    date: "",
    time: "",
    reason: "",
  });

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [message, setMessage] = useState("");

  // =============================
  // Fetch Doctors
  // =============================
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await getDoctors();

        const activeDoctors = (response.doctors || []).filter(
          (doctor) => doctor.status === "Active"
        );

        setDoctors(activeDoctors);
      } catch (error) {
        console.error("Failed to fetch doctors:", error);

        setMessage(
          error.response?.data?.message ||
            "Failed to load doctors."
        );
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // =============================
  // Departments
  // =============================
  const departments = [
    ...new Set(
      doctors
        .map((doctor) => doctor.department)
        .filter(Boolean)
    ),
  ];

  // =============================
  // Doctors by Department
  // =============================
  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.department === formData.department
  );

  // =============================
  // Selected Doctor
  // =============================
  const selectedDoctor = doctors.find(
    (doctor) => doctor.name === formData.doctor
  );

  // =============================
  // Convert Time to Minutes
  // =============================
  const timeToMinutes = (time) => {
    if (!time) return null;

    const match = time
      .trim()
      .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

    if (!match) return null;

    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3].toUpperCase();

    if (period === "AM" && hours === 12) {
      hours = 0;
    }

    if (period === "PM" && hours !== 12) {
      hours += 12;
    }

    return hours * 60 + minutes;
  };

  // =============================
  // Generate Time Slots
  // =============================
  const generateTimeSlots = (availableTime) => {
    if (!availableTime) return [];

    const parts = availableTime.split("-");

    if (parts.length !== 2) {
      return [];
    }

    const start = timeToMinutes(parts[0].trim());
    const end = timeToMinutes(parts[1].trim());

    if (start === null || end === null) {
      return [];
    }

    const slots = [];

    // 1-hour appointment slots
    for (
      let minutes = start;
      minutes <= end;
      minutes += 60
    ) {
      let hours = Math.floor(minutes / 60);
      const mins = minutes % 60;

      const period = hours >= 12 ? "PM" : "AM";

      if (hours === 0) {
        hours = 12;
      } else if (hours > 12) {
        hours -= 12;
      }

      const formattedMinutes = String(mins).padStart(
        2,
        "0"
      );

      slots.push(
        `${String(hours).padStart(
          2,
          "0"
        )}:${formattedMinutes} ${period}`
      );
    }

    return slots;
  };

  // =============================
  // Available Time Slots
  // =============================
  const timeSlots = selectedDoctor
    ? generateTimeSlots(
        selectedDoctor.availableTime
      )
    : [];

  // =============================
  // Check Selected Date Day
  // =============================
  const isSelectedDateAvailable = (date) => {
    if (!date || !selectedDoctor) {
      return true;
    }

    const selectedDate = new Date(
      `${date}T00:00:00`
    );

    const dayName = selectedDate.toLocaleDateString(
      "en-US",
      {
        weekday: "long",
      }
    );

    return selectedDoctor.availableDays?.some(
      (day) =>
        day.toLowerCase() ===
        dayName.toLowerCase()
    );
  };

  // =============================
  // Handle Input Change
  // =============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Department changed
    if (name === "department") {
      setFormData((prev) => ({
        ...prev,
        department: value,
        doctor: "",
        date: "",
        time: "",
      }));

      setMessage("");
      return;
    }

    // Doctor changed
    if (name === "doctor") {
      setFormData((prev) => ({
        ...prev,
        doctor: value,
        date: "",
        time: "",
      }));

      setMessage("");
      return;
    }

    // Date changed
    if (name === "date") {
      if (
        value &&
        selectedDoctor &&
        !isSelectedDateAvailable(value)
      ) {
        setFormData((prev) => ({
          ...prev,
          date: "",
          time: "",
        }));

        setMessage(
          `Doctor is not available on ${new Date(
            `${value}T00:00:00`
          ).toLocaleDateString("en-US", {
            weekday: "long",
          })}`
        );

        return;
      }

      setFormData((prev) => ({
        ...prev,
        date: value,
        time: "",
      }));

      setMessage("");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  // =============================
  // Submit
  // =============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.department ||
      !formData.doctor ||
      !formData.date ||
      !formData.time ||
      !formData.reason
    ) {
      setMessage("Please fill in all fields.");
      return;
    }

    // Frontend day validation
    if (!isSelectedDateAvailable(formData.date)) {
      setMessage("Doctor is not available on this day.");
      return;
    }

    try {
      const response = await bookAppointment(formData);

      setMessage(
        response.message ||
          "Appointment booked successfully."
      );

      setFormData({
        department: "",
        doctor: "",
        date: "",
        time: "",
        reason: "",
      });
    } catch (error) {
      console.error(
        "Appointment booking error:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Failed to book appointment. Please try again."
      );
    }
  };

  // =============================
  // Today's Date
  // =============================
  const today = new Date()
    .toISOString()
    .split("T")[0];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <PatientNavbar showBackToDashboard={true} />

      {/* Main */}
      <main className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-10">

        {/* Heading */}
        <div className="mb-8">

          <p className="text-blue-600 font-semibold uppercase tracking-wide">
            Patient Portal
          </p>

          <h1 className="mt-2 text-3xl lg:text-4xl font-bold text-slate-900">
            Book an Appointment
          </h1>

          <p className="mt-3 text-slate-600">
            Schedule an appointment with one of our healthcare
            professionals.
          </p>

        </div>

        {/* Form Card */}
        <div
          className="
            bg-white
            rounded-3xl
            border
            border-slate-200
            shadow-sm
            p-6
            sm:p-8
          "
        >

          {/* Card Header */}
          <div className="flex items-center gap-4 mb-8">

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
                text-2xl
              "
            >
              <FaCalendarCheck />
            </div>

            <div>

              <h2 className="text-xl font-bold text-slate-800">
                Appointment Details
              </h2>

              <p className="text-sm text-slate-500">
                Choose your preferred doctor and schedule.
              </p>

            </div>

          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* Department + Doctor */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Department */}
              <div>

                <label className="block mb-2 text-sm font-medium text-slate-700">
                  Department
                </label>

                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  disabled={loadingDoctors}
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-300
                    px-4
                    py-3
                    bg-white
                    text-slate-700
                    outline-none
                    transition
                    focus:border-blue-600
                    focus:ring-4
                    focus:ring-blue-100
                    disabled:bg-slate-100
                    disabled:cursor-not-allowed
                  "
                >

                  <option value="">
                    {loadingDoctors
                      ? "Loading departments..."
                      : "Select Department"}
                  </option>

                  {departments.map((department) => (
                    <option
                      key={department}
                      value={department}
                    >
                      {department}
                    </option>
                  ))}

                </select>

              </div>

              {/* Doctor */}
              <div>

                <label className="block mb-2 text-sm font-medium text-slate-700">
                  Doctor
                </label>

                <div className="relative">

                  <FaUserMd
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-slate-400
                    "
                  />

                  <select
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    disabled={
                      !formData.department ||
                      loadingDoctors
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      pl-11
                      pr-4
                      py-3
                      bg-white
                      text-slate-700
                      outline-none
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                      disabled:bg-slate-100
                      disabled:cursor-not-allowed
                    "
                  >

                    <option value="">
                      {!formData.department
                        ? "Select department first"
                        : loadingDoctors
                        ? "Loading doctors..."
                        : filteredDoctors.length === 0
                        ? "No doctors available"
                        : "Select Doctor"}
                    </option>

                    {filteredDoctors.map(
                      (doctor) => (
                        <option
                          key={doctor._id}
                          value={doctor.name}
                        >
                          {doctor.name}
                        </option>
                      )
                    )}

                  </select>

                </div>

              </div>

            </div>

            {/* Doctor Information */}
            {selectedDoctor && (
              <div
                className="
                  rounded-2xl
                  bg-blue-50
                  border
                  border-blue-100
                  p-4
                "
              >

                <div className="flex items-start gap-4">

                  <div
                    className="
                      w-12
                      h-12
                      rounded-xl
                      bg-blue-100
                      text-blue-600
                      flex
                      items-center
                      justify-center
                      text-xl
                      shrink-0
                    "
                  >
                    <FaUserMd />
                  </div>

                  <div>

                    <h3 className="font-bold text-slate-800">
                      {selectedDoctor.name}
                    </h3>

                    <p className="text-sm text-slate-600">
                      {selectedDoctor.specialization}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Available:{" "}
                      {selectedDoctor.availableDays?.join(
                        ", "
                      )}
                    </p>

                    <p className="text-sm text-slate-500">
                      Time:{" "}
                      {selectedDoctor.availableTime}
                    </p>

                  </div>

                </div>

              </div>
            )}

            {/* Date + Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Date */}
              <div>

                <label className="block mb-2 text-sm font-medium text-slate-700">
                  Appointment Date
                </label>

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={today}
                  disabled={!selectedDoctor}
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
                    disabled:bg-slate-100
                    disabled:cursor-not-allowed
                  "
                />

                {selectedDoctor && (
                  <p className="mt-2 text-xs text-slate-500">
                    Available days:{" "}
                    {selectedDoctor.availableDays?.join(
                      ", "
                    )}
                  </p>
                )}

              </div>

              {/* Time */}
              <div>

                <label className="block mb-2 text-sm font-medium text-slate-700">
                  Appointment Time
                </label>

                <div className="relative">

                  <FaClock
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-slate-400
                    "
                  />

                  <select
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    disabled={
                      !selectedDoctor ||
                      !formData.date
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-300
                      pl-11
                      pr-4
                      py-3
                      bg-white
                      text-slate-700
                      outline-none
                      transition
                      focus:border-blue-600
                      focus:ring-4
                      focus:ring-blue-100
                      disabled:bg-slate-100
                      disabled:cursor-not-allowed
                    "
                  >

                    <option value="">
                      {!selectedDoctor
                        ? "Select doctor first"
                        : !formData.date
                        ? "Select date first"
                        : !isSelectedDateAvailable(
                            formData.date
                          )
                        ? "Doctor unavailable on this day"
                        : timeSlots.length === 0
                        ? "No available times"
                        : "Select Time"}
                    </option>

                    {isSelectedDateAvailable(
                      formData.date
                    ) &&
                      timeSlots.map((time) => (
                        <option
                          key={time}
                          value={time}
                        >
                          {time}
                        </option>
                      ))}

                  </select>

                </div>

                {selectedDoctor && (
                  <p className="mt-2 text-xs text-slate-500">
                    Working hours:{" "}
                    {selectedDoctor.availableTime}
                  </p>
                )}

              </div>

            </div>

            {/* Reason */}
            <div>

              <label className="block mb-2 text-sm font-medium text-slate-700">
                Reason for Visit
              </label>

              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="5"
                placeholder="Briefly describe the reason for your visit..."
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  px-4
                  py-3
                  outline-none
                  resize-none
                  transition
                  focus:border-blue-600
                  focus:ring-4
                  focus:ring-blue-100
                "
              />

            </div>

            {/* Message */}
            {message && (
              <div
                className={`
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  ${
                    message.includes(
                      "successfully"
                    )
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-600"
                  }
                `}
              >
                {message}
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-col-reverse sm:flex-row gap-4 pt-2">

              <Link
                to="/patient/dashboard"
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  px-6
                  py-3
                  rounded-xl
                  border
                  border-slate-300
                  text-slate-600
                  font-semibold
                  hover:bg-slate-50
                  transition
                "
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="
                  flex-1
                  flex
                  items-center
                  justify-center
                  gap-2
                  px-6
                  py-3
                  rounded-xl
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  font-semibold
                  transition
                  hover:-translate-y-0.5
                "
              >
                <FaCalendarCheck />
                Book Appointment
              </button>

            </div>

          </form>

        </div>

      </main>

    </div>
  );
}