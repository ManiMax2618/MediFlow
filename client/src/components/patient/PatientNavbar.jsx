import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaHospital,
  FaBell,
  FaUser,
  FaSignOutAlt,
  FaArrowLeft,
} from "react-icons/fa";

import { getMyNotifications } from "../../services/patientNotificationService";

export default function PatientNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  // =====================================================
  // State
  // =====================================================

  const [unreadCount, setUnreadCount] = useState(0);

  // =====================================================
  // Patient Information
  // =====================================================

  const storedPatient = localStorage.getItem("patient");

  let patientName = "Patient";

  try {
    if (storedPatient) {
      const patient = JSON.parse(storedPatient);

      patientName =
        patient?.fullName ||
        patient?.name ||
        "Patient";
    }
  } catch (error) {
    console.error(
      "Failed to read patient information:",
      error
    );
  }

  // =====================================================
  // Current Page
  // =====================================================

  const isDashboard =
    location.pathname === "/patient/dashboard";

  // =====================================================
  // Fetch Unread Notifications
  // =====================================================

  useEffect(() => {
    const fetchUnreadNotifications = async () => {
      const token =
        localStorage.getItem("patientToken");

      if (!token) {
        setUnreadCount(0);
        return;
      }

      try {
        const response =
          await getMyNotifications();

        setUnreadCount(
          Number(
            response?.unreadCount || 0
          )
        );
      } catch (error) {
        console.error(
          "Failed to fetch notification count:",
          error
        );

        // If authentication has expired
        if (error.response?.status === 401) {
          localStorage.removeItem("patientToken");
          localStorage.removeItem("patient");

          navigate("/patient/login");
        }

        setUnreadCount(0);
      }
    };

    fetchUnreadNotifications();
  }, [navigate, location.pathname]);

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("patientToken");
    localStorage.removeItem("patient");

    navigate("/patient/login");
  };

  // =====================================================
  // Back to Dashboard
  // =====================================================

  const handleBackToDashboard = () => {
    navigate("/patient/dashboard");
  };

  // =====================================================
  // Notification Button
  // =====================================================

  const handleNotifications = () => {
    navigate("/patient/notifications");
  };

  return (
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
        <div className="h-20 flex items-center justify-between">

          {/* =====================================================
              LEFT — LOGO
          ===================================================== */}

          <Link
            to="/patient/dashboard"
            className="
              flex
              items-center
              gap-3
              shrink-0
            "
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
              <h1
                className="
                  text-xl
                  sm:text-2xl
                  font-bold
                  text-slate-800
                "
              >
                MediFlow
              </h1>

              <p className="text-xs sm:text-sm text-slate-500">
                Patient Portal
              </p>
            </div>
          </Link>

          {/* =====================================================
              DASHBOARD NAVBAR
          ===================================================== */}

          {isDashboard && (
            <>
              {/* =================================================
                  DESKTOP
              ================================================= */}

              <div className="hidden md:flex items-center gap-4">

                {/* ---------------------------------------------
                    Notifications
                ---------------------------------------------- */}

                <button
                  type="button"
                  onClick={handleNotifications}
                  className="
                    relative
                    w-11
                    h-11
                    rounded-full
                    bg-blue-50
                    text-blue-600
                    flex
                    items-center
                    justify-center
                    hover:bg-blue-100
                    transition
                  "
                  aria-label="Notifications"
                >
                  <FaBell />

                  {/* Unread Badge */}

                  {unreadCount > 0 && (
                    <span
                      className="
                        absolute
                        -top-1
                        -right-1
                        min-w-[20px]
                        h-5
                        px-1
                        rounded-full
                        bg-red-500
                        text-white
                        text-[11px]
                        font-bold
                        flex
                        items-center
                        justify-center
                        border-2
                        border-white
                      "
                    >
                      {unreadCount > 99
                        ? "99+"
                        : unreadCount}
                    </span>
                  )}
                </button>

                {/* ---------------------------------------------
                    Patient Name
                ---------------------------------------------- */}

                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800">
                    {patientName}
                  </p>

                  <p className="text-xs text-slate-500">
                    Patient
                  </p>
                </div>

                {/* ---------------------------------------------
                    Profile
                ---------------------------------------------- */}

                <button
                  type="button"
                  onClick={() =>
                    navigate("/patient/profile")
                  }
                  className="
                    w-11
                    h-11
                    rounded-full
                    bg-blue-100
                    text-blue-600
                    flex
                    items-center
                    justify-center
                    hover:bg-blue-200
                    transition
                  "
                  aria-label="Profile"
                >
                  <FaUser />
                </button>

                {/* ---------------------------------------------
                    Logout
                ---------------------------------------------- */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    flex
                    items-center
                    gap-2
                    px-3
                    py-2
                    rounded-lg
                    text-slate-500
                    hover:text-red-500
                    hover:bg-red-50
                    transition
                  "
                >
                  <FaSignOutAlt />

                  <span>
                    Logout
                  </span>
                </button>
              </div>

              {/* =================================================
                  MOBILE
              ================================================= */}

              <div
                className="
                  flex
                  md:hidden
                  items-center
                  gap-2
                "
              >

                {/* ---------------------------------------------
                    Notifications
                ---------------------------------------------- */}

                <button
                  type="button"
                  onClick={handleNotifications}
                  className="
                    relative
                    w-10
                    h-10
                    rounded-full
                    bg-blue-50
                    text-blue-600
                    flex
                    items-center
                    justify-center
                  "
                  aria-label="Notifications"
                >
                  <FaBell />

                  {/* Unread Badge */}

                  {unreadCount > 0 && (
                    <span
                      className="
                        absolute
                        -top-1
                        -right-1
                        min-w-[18px]
                        h-[18px]
                        px-1
                        rounded-full
                        bg-red-500
                        text-white
                        text-[10px]
                        font-bold
                        flex
                        items-center
                        justify-center
                        border-2
                        border-white
                      "
                    >
                      {unreadCount > 99
                        ? "99+"
                        : unreadCount}
                    </span>
                  )}
                </button>

                {/* ---------------------------------------------
                    Profile
                ---------------------------------------------- */}

                <button
                  type="button"
                  onClick={() =>
                    navigate("/patient/profile")
                  }
                  className="
                    w-10
                    h-10
                    rounded-full
                    bg-blue-100
                    text-blue-600
                    flex
                    items-center
                    justify-center
                  "
                  aria-label="Profile"
                >
                  <FaUser />
                </button>
              </div>
            </>
          )}

          {/* =====================================================
              INNER PATIENT PAGES
          ===================================================== */}

          {!isDashboard && (
            <>
              {/* ---------------------------------------------
                  Desktop
              ---------------------------------------------- */}

              <button
                type="button"
                onClick={handleBackToDashboard}
                className="
                  hidden
                  sm:flex
                  items-center
                  gap-2
                  text-blue-600
                  font-semibold
                  hover:text-blue-700
                  transition
                "
              >
                <FaArrowLeft />

                <span>
                  Dashboard
                </span>
              </button>

              {/* ---------------------------------------------
                  Mobile
              ---------------------------------------------- */}

              <button
                type="button"
                onClick={handleBackToDashboard}
                className="
                  flex
                  sm:hidden
                  items-center
                  gap-1.5
                  text-blue-600
                  font-semibold
                  text-sm
                "
              >
                <FaArrowLeft />

                <span>
                  Dashboard
                </span>
              </button>
            </>
          )}

        </div>
      </div>
    </header>
  );
}