import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  FaHospital,
  FaUserMd,
  FaBell,
  FaSignOutAlt,
  FaArrowLeft,
} from "react-icons/fa";

import { useEffect, useState } from "react";

import {
  getDoctorNotifications,
} from "../../services/doctorService";

export default function DoctorNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] =
    useState(0);

  // =====================================================
  // Doctor Information
  // =====================================================

  const storedDoctor =
    localStorage.getItem("doctor");

  let doctorName = "Doctor";
  let specialization =
    "Medical Professional";

  try {
    if (storedDoctor) {
      const doctor = JSON.parse(
        storedDoctor
      );

      doctorName =
        doctor?.name ||
        doctor?.fullName ||
        "Doctor";

      specialization =
        doctor?.specialization ||
        "Medical Professional";
    }
  } catch (error) {
    console.error(
      "Failed to read doctor information:",
      error
    );
  }

  // =====================================================
  // Current Page
  // =====================================================

  const isDashboard =
    location.pathname === "/doctor/dashboard";

  // =====================================================
  // Load Doctor Notification Count
  // =====================================================

  useEffect(() => {
    const loadNotificationCount =
      async () => {
        try {
          const data =
            await getDoctorNotifications();

          setUnreadCount(
            data?.unreadCount || 0
          );
        } catch (error) {
          console.error(
            "Failed to load doctor notification count:",
            error
          );

          setUnreadCount(0);
        }
      };

    if (
      localStorage.getItem("doctorToken")
    ) {
      loadNotificationCount();
    }
  }, [location.pathname]);

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem(
      "doctorToken"
    );

    localStorage.removeItem(
      "doctor"
    );

    navigate("/doctor/login", {
      replace: true,
    });
  };

  // =====================================================
  // Back To Dashboard
  // =====================================================

  const handleBackToDashboard = () => {
    navigate("/doctor/dashboard");
  };

  // =====================================================
  // Notifications
  // =====================================================

  const handleNotifications = () => {
    navigate("/doctor/notifications");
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
        <div
          className="
            min-h-20
            py-3
            flex
            items-center
            justify-between
            gap-4
          "
        >

          {/* =====================================================
              LEFT — LOGO
          ===================================================== */}

          <Link
            to="/doctor/dashboard"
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
                Doctor Portal
              </p>
            </div>
          </Link>

          {/* =====================================================
              DESKTOP — DASHBOARD
          ===================================================== */}

          {isDashboard && (
            <div
              className="
                hidden
                md:flex
                items-center
                gap-4
              "
            >

              {/* Notifications */}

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

                {unreadCount > 0 && (
                  <span
                    className="
                      absolute
                      -top-1
                      -right-1
                      min-w-5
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

              {/* Doctor Information */}

              <div className="text-right">
                <p className="text-sm font-semibold text-slate-800">
                  {doctorName}
                </p>

                <p className="text-xs text-slate-500">
                  {specialization}
                </p>
              </div>

              {/* Doctor Icon */}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/doctor/dashboard"
                  )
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
                aria-label="Doctor Dashboard"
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
          )}

          {/* =====================================================
              DESKTOP — INNER DOCTOR PAGES
          ===================================================== */}

          {!isDashboard && (
            <button
              type="button"
              onClick={
                handleBackToDashboard
              }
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
          )}

          {/* =====================================================
              MOBILE
          ===================================================== */}

          <div
            className="
              flex
              md:hidden
              items-center
              gap-2
            "
          >

            {isDashboard ? (
              <>
                {/* Notifications */}

                <button
                  type="button"
                  onClick={
                    handleNotifications
                  }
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

                  {unreadCount > 0 && (
                    <span
                      className="
                        absolute
                        -top-1
                        -right-1
                        min-w-5
                        h-5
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

                {/* Doctor Icon */}

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/doctor/dashboard"
                    )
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
                  aria-label="Doctor Dashboard"
                >
                  <FaUserMd />
                </button>

                {/* Logout */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    w-10
                    h-10
                    rounded-full
                    bg-red-50
                    text-red-500
                    flex
                    items-center
                    justify-center
                  "
                  aria-label="Logout"
                >
                  <FaSignOutAlt />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={
                  handleBackToDashboard
                }
                className="
                  flex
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
            )}
          </div>
        </div>
      </div>
    </header>
  );
}