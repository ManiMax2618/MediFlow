import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTrash,
  FaUserMd,
} from "react-icons/fa";

import {
  getDoctors,
  deleteDoctor,
} from "../../services/doctorService";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==============================
  // Fetch Doctors
  // ==============================
  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDoctors();

      setDoctors(response.doctors || []);
    } catch (error) {
      console.error("Failed to fetch doctors:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // ==============================
  // Delete Doctor
  // ==============================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this doctor?"
    );

    if (!confirmed) return;

    try {
      await deleteDoctor(id);

      setDoctors((prevDoctors) =>
        prevDoctors.filter(
          (doctor) => doctor._id !== id
        )
      );
    } catch (error) {
      console.error("Delete doctor error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to delete doctor."
      );
    }
  };

  // ==============================
  // Search
  // ==============================
  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.toLowerCase();

    return (
      doctor.name
        ?.toLowerCase()
        .includes(searchText) ||
      doctor.department
        ?.toLowerCase()
        .includes(searchText) ||
      doctor.specialization
        ?.toLowerCase()
        .includes(searchText)
    );
  });

  return (
    <DashboardLayout>

      {/* ==============================
          PAGE CONTENT
      =============================== */}
      <div className="w-full">

        {/* ==============================
            Heading
        =============================== */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

          <div>

            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900">
              Doctors
            </h1>

            <p className="mt-3 text-slate-600">
              Manage doctors, departments and specialties.
            </p>

          </div>

          {/* Add Doctor */}
          <Link
            to="/doctors/add"
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              px-5
              py-3
              rounded-xl
              bg-blue-600
              hover:bg-blue-700
              text-white
              font-semibold
              transition
            "
          >
            <FaPlus />
            Add Doctor
          </Link>

        </div>

        {/* ==============================
            Search
        =============================== */}
        <div className="mt-8">

          <div className="relative max-w-xl">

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
              placeholder="Search doctors, departments or specialties..."
              className="
                w-full
                rounded-2xl
                border
                border-slate-300
                bg-white
                pl-11
                pr-4
                py-3.5
                outline-none
                transition
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-100
              "
            />

          </div>

        </div>

        {/* ==============================
            Error
        =============================== */}
        {!loading && error && (
          <div
            className="
              mt-8
              rounded-2xl
              bg-red-50
              border
              border-red-100
              p-5
              text-red-600
            "
          >
            {error}
          </div>
        )}

        {/* ==============================
            Loading
        =============================== */}
        {loading && (
          <div className="mt-12 flex justify-center">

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
        )}

        {/* ==============================
            Empty State
        =============================== */}
        {!loading &&
          !error &&
          filteredDoctors.length === 0 && (
            <div
              className="
                mt-10
                bg-white
                rounded-3xl
                border
                border-slate-200
                p-10
                text-center
              "
            >

              <div
                className="
                  w-16
                  h-16
                  mx-auto
                  rounded-2xl
                  bg-blue-100
                  text-blue-600
                  flex
                  items-center
                  justify-center
                  text-2xl
                "
              >
                <FaUserMd />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                No doctors found
              </h2>

              <p className="mt-2 text-slate-500">
                Try a different search or add a new doctor.
              </p>

            </div>
          )}

        {/* ==============================
            Doctor Cards
        =============================== */}
        {!loading &&
          !error &&
          filteredDoctors.length > 0 && (
            <div
              className="
                mt-10
                grid
                grid-cols-1
                md:grid-cols-2
                xl:grid-cols-3
                gap-6
              "
            >

              {filteredDoctors.map((doctor) => (

                <div
                  key={doctor._id}
                  className="
                    bg-white
                    rounded-3xl
                    border
                    border-slate-200
                    p-6
                    shadow-sm
                    hover:shadow-lg
                    hover:-translate-y-1
                    transition-all
                    duration-300
                  "
                >

                  {/* Doctor Header */}
                  <div className="flex items-start justify-between gap-4">

                    <div className="flex items-center gap-4">

                      <div
                        className="
                          w-14
                          h-14
                          rounded-2xl
                          bg-emerald-100
                          text-emerald-600
                          flex
                          items-center
                          justify-center
                          text-2xl
                          shrink-0
                        "
                      >
                        <FaUserMd />
                      </div>

                      <div>

                        <h2 className="text-lg font-bold text-slate-800">
                          {doctor.name}
                        </h2>

                        <p className="text-sm text-slate-500">
                          {doctor.specialization}
                        </p>

                      </div>

                    </div>

                    <span
                      className={`
                        px-3
                        py-1
                        rounded-full
                        text-xs
                        font-semibold
                        ${
                          doctor.status === "Active"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }
                      `}
                    >
                      {doctor.status}
                    </span>

                  </div>

                  {/* Details */}
                  <div className="mt-6 space-y-3">

                    <div className="flex justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Department
                      </span>

                      <span className="text-sm font-semibold text-slate-700 text-right">
                        {doctor.department}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Experience
                      </span>

                      <span className="text-sm font-semibold text-slate-700">
                        {doctor.experience} years
                      </span>

                    </div>

                    <div className="flex justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Qualification
                      </span>

                      <span className="text-sm font-semibold text-slate-700 text-right">
                        {doctor.qualification}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Available
                      </span>

                      <span className="text-sm font-semibold text-slate-700 text-right">
                        {doctor.availableTime}
                      </span>

                    </div>

                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-5 border-t border-slate-100 flex gap-3">

                    <Link
                      to={`/doctors/edit/${doctor._id}`}
                      className="
                        flex-1
                        flex
                        items-center
                        justify-center
                        gap-2
                        px-4
                        py-2.5
                        rounded-xl
                        border
                        border-blue-600
                        text-blue-600
                        hover:bg-blue-50
                        font-semibold
                        transition
                      "
                    >
                      <FaEdit />
                      Edit
                    </Link>

                    <button
                      onClick={() =>
                        handleDelete(doctor._id)
                      }
                      className="
                        px-4
                        py-2.5
                        rounded-xl
                        bg-red-50
                        text-red-600
                        hover:bg-red-100
                        font-semibold
                        transition
                      "
                      aria-label={`Delete ${doctor.name}`}
                    >
                      <FaTrash />
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

      </div>

    </DashboardLayout>
  );
}