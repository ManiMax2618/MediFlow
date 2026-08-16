import React, {
  useEffect,
  useState,
} from "react";

import {
  FaBell,
  FaCheck,
  FaCheckDouble,
  FaCalendarAlt,
  FaArrowLeft,
  FaInfoCircle,
  FaExclamationCircle,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import {
  getDoctorNotifications,
  markDoctorNotificationAsRead,
  markAllDoctorNotificationsAsRead,
  clearAllDoctorNotifications,
} from "../../services/doctorService";

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [clearingAll, setClearingAll] =
    useState(false);

  // =====================================================
  // Load Notifications
  // =====================================================

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getDoctorNotifications();

      setNotifications(
        response.notifications || []
      );

      setUnreadCount(
        response.unreadCount || 0
      );
    } catch (err) {
      console.error(
        "Load doctor notifications error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // Initial Load
  // =====================================================

  useEffect(() => {
    loadNotifications();
  }, []);

  // =====================================================
  // Mark One Notification As Read
  // =====================================================

  const handleMarkAsRead = async (
    notification
  ) => {
    try {
      if (notification.isRead) {
        return;
      }

      await markDoctorNotificationAsRead(
        notification._id
      );

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === notification._id
            ? {
                ...item,
                isRead: true,
              }
            : item
        )
      );

      setUnreadCount((prev) =>
        Math.max(prev - 1, 0)
      );
    } catch (err) {
      console.error(
        "Mark notification as read error:",
        err
      );
    }
  };

  // =====================================================
  // Mark All As Read
  // =====================================================

  const handleMarkAllAsRead = async () => {
    try {
      if (unreadCount === 0) {
        return;
      }

      await markAllDoctorNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error(
        "Mark all notifications as read error:",
        err
      );
    }
  };

  // =====================================================
  // Clear All Notifications
  // =====================================================

  const handleClearAll = async () => {
    if (notifications.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to clear all notifications?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setClearingAll(true);

      await clearAllDoctorNotifications();

      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error(
        "Clear doctor notifications error:",
        err
      );
    } finally {
      setClearingAll(false);
    }
  };

  // =====================================================
  // Notification Click
  // =====================================================

  const handleNotificationClick = async (
    notification
  ) => {
    await handleMarkAsRead(notification);

    // If notification is related to an appointment,
    // open Doctor Appointments page.
    if (
      notification.type === "Appointment" &&
      notification.relatedId
    ) {
      navigate("/doctor/appointments");
      return;
    }
  };

  // =====================================================
  // Format Date
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // =====================================================
  // Notification Icon
  // =====================================================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "Appointment":
        return (
          <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
            <FaCalendarAlt />
          </div>
        );

      case "Medical Record":
        return (
          <div className="w-11 h-11 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
            <FaCheck />
          </div>
        );

      case "Billing":
        return (
          <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
            <FaInfoCircle />
          </div>
        );

      default:
        return (
          <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
            <FaBell />
          </div>
        );
    }
  };

  // =====================================================
  // Render
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================================
          Navbar
      ================================================= */}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="h-16 flex items-center justify-between">

            {/* Left */}

            <div className="flex items-center gap-3">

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
                  rounded-lg
                  flex
                  items-center
                  justify-center
                  text-slate-600
                  hover:bg-slate-100
                  transition
                "
              >
                <FaArrowLeft />
              </button>

              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                  Notifications
                </h1>

                <p className="hidden sm:block text-xs text-slate-500">
                  Doctor Portal
                </p>
              </div>

            </div>

            {/* Right */}

            <div className="flex items-center gap-2">

              <div className="relative w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <FaBell />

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
              </div>

            </div>

          </div>

        </div>

      </header>

      {/* =================================================
          Main Content
      ================================================= */}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Page Header */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

          <div>
            <p className="text-sm font-semibold text-blue-600">
              Doctor Portal
            </p>

            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              Your Notifications
            </h2>

            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Stay updated with your appointments
              and patient activity.
            </p>
          </div>

          {/* Notification Actions */}

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  px-4
                  py-2.5
                  rounded-lg
                  bg-blue-600
                  text-white
                  text-sm
                  font-semibold
                  hover:bg-blue-700
                  transition
                "
              >
                <FaCheckDouble />
                <span>Mark all as read</span>
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                disabled={clearingAll}
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  px-4
                  py-2.5
                  rounded-lg
                  bg-red-50
                  text-red-600
                  text-sm
                  font-semibold
                  hover:bg-red-100
                  transition
                  disabled:opacity-60
                  disabled:cursor-not-allowed
                "
              >
                {clearingAll ? "Clearing..." : "Clear notifications"}
              </button>
            )}
          </div>

        </div>

        {/* =================================================
            Loading
        ================================================= */}

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">

            <div className="w-10 h-10 mx-auto border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />

            <p className="mt-4 text-sm text-slate-500">
              Loading notifications...
            </p>

          </div>
        )}

        {/* =================================================
            Error
        ================================================= */}

        {!loading && error && (
          <div className="bg-white rounded-2xl border border-red-200 p-6 text-center">

            <div className="w-12 h-12 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <FaExclamationCircle />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              Unable to load notifications
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={loadNotifications}
              className="
                mt-4
                px-5
                py-2.5
                rounded-lg
                bg-blue-600
                text-white
                text-sm
                font-semibold
                hover:bg-blue-700
                transition
              "
            >
              Try Again
            </button>

          </div>
        )}

        {/* =================================================
            Empty State
        ================================================= */}

        {!loading &&
          !error &&
          notifications.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-14 text-center">

              <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-2xl">
                <FaBell />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                No notifications
              </h3>

              <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
                You're all caught up. New appointment
                notifications will appear here.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/doctor/dashboard"
                  )
                }
                className="
                  mt-6
                  px-5
                  py-2.5
                  rounded-lg
                  bg-blue-600
                  text-white
                  text-sm
                  font-semibold
                  hover:bg-blue-700
                  transition
                "
              >
                Back to Dashboard
              </button>

            </div>
          )}

        {/* =================================================
            Notifications List
        ================================================= */}

        {!loading &&
          !error &&
          notifications.length > 0 && (
            <div className="space-y-3">

              {notifications.map(
                (notification) => (
                  <button
                    key={notification._id}
                    type="button"
                    onClick={() =>
                      handleNotificationClick(
                        notification
                      )
                    }
                    className={`
                      w-full
                      text-left
                      bg-white
                      rounded-2xl
                      border
                      p-4
                      sm:p-5
                      transition
                      hover:shadow-sm
                      ${
                        notification.isRead
                          ? "border-slate-200"
                          : "border-blue-200 bg-blue-50/40"
                      }
                    `}
                  >

                    <div className="flex items-start gap-3 sm:gap-4">

                      {/* Icon */}

                      {getNotificationIcon(
                        notification.type
                      )}

                      {/* Content */}

                      <div className="min-w-0 flex-1">

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">

                          <h3
                            className={`
                              text-sm
                              sm:text-base
                              font-bold
                              ${
                                notification.isRead
                                  ? "text-slate-800"
                                  : "text-slate-900"
                              }
                            `}
                          >
                            {notification.title}
                          </h3>

                          {!notification.isRead && (
                            <span className="self-start inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                              <span className="w-2 h-2 rounded-full bg-blue-600" />
                              New
                            </span>
                          )}

                        </div>

                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {notification.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">

                          <span>
                            {formatDate(
                              notification.createdAt
                            )}
                          </span>

                          {notification.type && (
                            <>
                              <span>•</span>

                              <span>
                                {notification.type}
                              </span>
                            </>
                          )}

                        </div>

                      </div>

                    </div>

                  </button>
                )
              )}

            </div>
          )}

      </main>
    </div>
  );
};

export default Notifications;