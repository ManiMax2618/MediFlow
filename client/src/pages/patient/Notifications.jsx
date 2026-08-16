import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaBell,
  FaCalendarCheck,
  FaFileMedical,
  FaPrescriptionBottleAlt,
  FaFileInvoiceDollar,
  FaCheck,
  FaCheckDouble,
  FaInfoCircle,
  FaSpinner,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import PatientNavbar from "../../components/patient/PatientNavbar";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearAllNotifications,
} from "../../services/patientNotificationService";

export default function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);

  // =====================================================
  // Fetch Notifications
  // =====================================================

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const response =
        await getMyNotifications();

      setNotifications(
        response?.notifications || []
      );

      setUnreadCount(
        response?.unreadCount || 0
      );
    } catch (error) {
      console.error(
        "Fetch notifications error:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem(
          "patientToken"
        );

        localStorage.removeItem("patient");

        navigate("/patient/login");

        return;
      }

      toast.error(
        error.response?.data?.message ||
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
    fetchNotifications();
  }, []);

  // =====================================================
  // Mark One Notification As Read
  // =====================================================

  const handleMarkAsRead = async (
    notification
  ) => {
    if (notification.isRead) {
      return;
    }

    try {
      setMarkingId(notification._id);

      await markNotificationAsRead(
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
        Math.max(0, prev - 1)
      );
    } catch (error) {
      console.error(
        "Mark notification as read error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update notification"
      );
    } finally {
      setMarkingId(null);
    }
  };

  // =====================================================
  // Mark All As Read
  // =====================================================

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) {
      return;
    }

    try {
      setMarkingAll(true);

      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);

      toast.success(
        "All notifications marked as read"
      );
    } catch (error) {
      console.error(
        "Mark all notifications error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update notifications"
      );
    } finally {
      setMarkingAll(false);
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

      await clearAllNotifications();

      setNotifications([]);
      setUnreadCount(0);

      toast.success("All notifications cleared");
    } catch (error) {
      console.error(
        "Clear notifications error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to clear notifications"
      );
    } finally {
      setClearingAll(false);
    }
  };

  // =====================================================
  // Notification Icon
  // =====================================================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "Appointment":
        return (
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
            <FaCalendarCheck size={18} />
          </div>
        );

      case "Medical Record":
        return (
          <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
            <FaFileMedical size={18} />
          </div>
        );

      case "Prescription":
        return (
          <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <FaPrescriptionBottleAlt
              size={18}
            />
          </div>
        );

      case "Billing":
        return (
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <FaFileInvoiceDollar
              size={18}
            />
          </div>
        );

      default:
        return (
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
            <FaInfoCircle size={18} />
          </div>
        );
    }
  };

  // =====================================================
  // Date Formatter
  // =====================================================

  const formatNotificationDate = (
    date
  ) => {
    if (!date) return "";

    const notificationDate =
      new Date(date);

    const now = new Date();

    const difference =
      now.getTime() -
      notificationDate.getTime();

    const minutes = Math.floor(
      difference / (1000 * 60)
    );

    const hours = Math.floor(
      difference / (1000 * 60 * 60)
    );

    const days = Math.floor(
      difference / (1000 * 60 * 60 * 24)
    );

    if (minutes < 1) {
      return "Just now";
    }

    if (minutes < 60) {
      return `${minutes} ${
        minutes === 1
          ? "minute"
          : "minutes"
      } ago`;
    }

    if (hours < 24) {
      return `${hours} ${
        hours === 1 ? "hour" : "hours"
      } ago`;
    }

    if (days < 7) {
      return `${days} ${
        days === 1 ? "day" : "days"
      } ago`;
    }

    return notificationDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // Loading State
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100">
        <PatientNavbar />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12">
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <FaSpinner
              className="animate-spin text-blue-600"
              size={32}
            />

            <p className="mt-4 text-slate-500">
              Loading notifications...
            </p>
          </div>
        </main>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-100">
      <PatientNavbar />

      {/* =================================================
          MAIN
      ================================================= */}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-10">

        {/* Back */}

        {/* <button
          type="button"
          onClick={() =>
            navigate("/patient/dashboard")
          }
          className="flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition"
        >
          <FaArrowLeft />

          Back to Dashboard
        </button> */}

        {/* Page Header */}

        <div className="mt-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">

          <div>
            <p className="text-sm font-semibold tracking-wide text-blue-600 uppercase">
              Patient Portal
            </p>

            <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-800">
              Notifications
            </h1>

            <p className="mt-2 text-slate-500">
              Stay updated with your appointments,
              medical records, prescriptions and billing.
            </p>
          </div>

          {/* Unread Count */}

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm">
              <span className="text-sm text-slate-500">
                Unread
              </span>

              <span className="ml-2 font-bold text-blue-600">
                {unreadCount}
              </span>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={markingAll}
                className="
                  flex
                  items-center
                  gap-2
                  px-4
                  py-2.5
                  rounded-xl
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  font-semibold
                  transition
                  disabled:opacity-60
                  disabled:cursor-not-allowed
                "
              >
                {markingAll ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <FaCheckDouble />
                )}

                {markingAll
                  ? "Updating..."
                  : "Mark all as read"}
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
                  gap-2
                  px-4
                  py-2.5
                  rounded-xl
                  bg-red-50
                  hover:bg-red-100
                  text-red-600
                  font-semibold
                  transition
                  disabled:opacity-60
                  disabled:cursor-not-allowed
                "
              >
                {clearingAll
                  ? "Clearing..."
                  : "Clear notifications"}
              </button>
            )}
          </div>
        </div>

        {/* =================================================
            Notifications
        ================================================= */}

        <section className="mt-8">

          {notifications.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 sm:p-14 text-center">

              <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <FaBell size={26} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                No notifications
              </h2>

              <p className="mt-2 text-slate-500 max-w-md mx-auto">
                You're all caught up. New updates about
                your appointments, medical records,
                prescriptions and billing will appear here.
              </p>

              <Link
                to="/patient/dashboard"
                className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-4">

              {notifications.map(
                (notification) => (
                  <div
                    key={notification._id}
                    className={`
                      relative
                      bg-white
                      rounded-2xl
                      border
                      shadow-sm
                      p-5
                      sm:p-6
                      transition
                      ${
                        notification.isRead
                          ? "border-slate-200"
                          : "border-blue-200 bg-blue-50/40"
                      }
                    `}
                  >

                    {/* Unread indicator */}

                    {!notification.isRead && (
                      <span className="absolute top-5 right-5 w-2.5 h-2.5 rounded-full bg-blue-600" />
                    )}

                    <div className="flex items-start gap-4">

                      {/* Icon */}

                      {getNotificationIcon(
                        notification.type
                      )}

                      {/* Content */}

                      <div className="min-w-0 flex-1 pr-5">

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">

                          <div>
                            <h3
                              className={`
                                text-base
                                sm:text-lg
                                font-bold
                                ${
                                  notification.isRead
                                    ? "text-slate-700"
                                    : "text-slate-900"
                                }
                              `}
                            >
                              {notification.title}
                            </h3>

                            <span className="inline-flex mt-2 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold">
                              {notification.type}
                            </span>
                          </div>

                          <span className="text-xs sm:text-sm text-slate-400 whitespace-nowrap">
                            {formatNotificationDate(
                              notification.createdAt
                            )}
                          </span>

                        </div>

                        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                          {notification.message}
                        </p>

                        {/* Action */}

                        {!notification.isRead && (
                          <button
                            type="button"
                            onClick={() =>
                              handleMarkAsRead(
                                notification
                              )
                            }
                            disabled={
                              markingId ===
                              notification._id
                            }
                            className="
                              mt-4
                              inline-flex
                              items-center
                              gap-2
                              text-sm
                              font-semibold
                              text-blue-600
                              hover:text-blue-700
                              transition
                              disabled:opacity-50
                            "
                          >
                            {markingId ===
                            notification._id ? (
                              <FaSpinner className="animate-spin" />
                            ) : (
                              <FaCheck />
                            )}

                            Mark as read
                          </button>
                        )}

                        {notification.isRead && (
                          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-600 font-medium">
                            <FaCheck />

                            Read
                          </div>
                        )}

                      </div>
                    </div>
                  </div>
                )
              )}

            </div>
          )}

        </section>
      </main>
    </div>
  );
}