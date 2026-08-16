import { useEffect, useState } from "react";

import {
  FaUserInjured,
  FaUserMd,
  FaCalendarCheck,
  FaClock,
  FaPlus,
  FaArrowRight,
} from "react-icons/fa";

import { Link } from "react-router-dom";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { getDashboardStats } from "../../services/managementService";

export default function Dashboard() {
  // =====================================================
  // Dashboard Statistics
  // =====================================================

  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    todaysAppointments: 0,
    pendingAppointments: 0,
  });

  const [loading, setLoading] = useState(true);

  // =====================================================
  // Management User
  // =====================================================

  const managementUser = JSON.parse(
    localStorage.getItem("managementUser") || "null"
  );

  const userName =
    managementUser?.name || "MediFlow Admin";

  // =====================================================
  // Fetch Dashboard Statistics
  // =====================================================

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await getDashboardStats();

        if (response.success) {
          setStats(response.stats);
        }
      } catch (error) {
        console.error(
          "Failed to fetch dashboard statistics:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  // =====================================================
  // UI
  // =====================================================

  return (
    <DashboardLayout>

      {/* =================================================
          Welcome Section
      ================================================= */}

      <div className="mb-8">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div>

            <p className="text-sm font-medium text-blue-600 mb-1">
              Hospital Overview
            </p>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
              Good morning, {userName} 👋
            </h1>

            <p className="text-slate-500 mt-2">
              Here's what's happening across MediFlow today.
            </p>

          </div>

          <Link
            to="/doctors/add"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold transition shadow-sm"
          >
            <FaPlus />
            Add Doctor
          </Link>

        </div>

      </div>


      {/* =================================================
          Statistics Cards
      ================================================= */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

        {/* =========================
            Total Patients
        ========================== */}

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-500">
                Total Patients
              </p>

              <h2 className="text-3xl font-bold text-slate-800 mt-2">
                {loading ? "..." : stats.totalPatients}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Registered patients
              </p>

            </div>

            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <FaUserInjured size={20} />
            </div>

          </div>

        </div>


        {/* =========================
            Total Doctors
        ========================== */}

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-500">
                Total Doctors
              </p>

              <h2 className="text-3xl font-bold text-slate-800 mt-2">
                {loading ? "..." : stats.totalDoctors}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Active doctors
              </p>

            </div>

            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <FaUserMd size={20} />
            </div>

          </div>

        </div>


        {/* =========================
            Today's Appointments
        ========================== */}

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-500">
                Today's Appointments
              </p>

              <h2 className="text-3xl font-bold text-slate-800 mt-2">
                {loading ? "..." : stats.todaysAppointments}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Scheduled for today
              </p>

            </div>

            <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
              <FaCalendarCheck size={20} />
            </div>

          </div>

        </div>


        {/* =========================
            Pending Appointments
        ========================== */}

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-500">
                Pending Appointments
              </p>

              <h2 className="text-3xl font-bold text-slate-800 mt-2">
                {loading ? "..." : stats.pendingAppointments}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Awaiting confirmation
              </p>

            </div>

            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <FaClock size={20} />
            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          Main Content
      ================================================= */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">


        {/* =================================================
            Today's Appointments
        ================================================= */}

        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm">

          <div className="p-6 border-b border-slate-100 flex items-center justify-between">

            <div>

              <h2 className="text-lg font-bold text-slate-800">
                Today's Appointments
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Overview of today's scheduled visits
              </p>

            </div>

            <Link
              to="/appointments"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-2"
            >
              View all
              <FaArrowRight size={12} />
            </Link>

          </div>


          <div className="p-6">

            <div className="flex flex-col items-center justify-center py-12 text-center">

              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                <FaCalendarCheck size={24} />
              </div>

              <h3 className="font-semibold text-slate-700">
                No appointment data yet
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-md">
                Today's appointments will appear here.
              </p>

            </div>

          </div>

        </div>


        {/* =================================================
            Quick Actions
        ================================================= */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">

          <div className="p-6 border-b border-slate-100">

            <h2 className="text-lg font-bold text-slate-800">
              Quick Actions
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Frequently used management actions
            </p>

          </div>


          <div className="p-6 space-y-3">


            {/* Add Doctor */}

            <Link
              to="/doctors/add"
              className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-blue-50 transition group"
            >

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FaUserMd />
                </div>

                <div>

                  <p className="font-semibold text-slate-700">
                    Add Doctor
                  </p>

                  <p className="text-xs text-slate-500">
                    Create a doctor account
                  </p>

                </div>

              </div>

              <FaArrowRight className="text-slate-400 group-hover:text-blue-600" />

            </Link>


            {/* View Patients */}

            <Link
              to="/patients"
              className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-blue-50 transition group"
            >

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FaUserInjured />
                </div>

                <div>

                  <p className="font-semibold text-slate-700">
                    View Patients
                  </p>

                  <p className="text-xs text-slate-500">
                    Manage patient records
                  </p>

                </div>

              </div>

              <FaArrowRight className="text-slate-400 group-hover:text-blue-600" />

            </Link>


            {/* Manage Doctors */}

            <Link
              to="/doctors"
              className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-blue-50 transition group"
            >

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
                  <FaUserMd />
                </div>

                <div>

                  <p className="font-semibold text-slate-700">
                    Manage Doctors
                  </p>

                  <p className="text-xs text-slate-500">
                    View and manage doctors
                  </p>

                </div>

              </div>

              <FaArrowRight className="text-slate-400 group-hover:text-blue-600" />

            </Link>

          </div>

        </div>

      </div>

    </DashboardLayout>
  );
}