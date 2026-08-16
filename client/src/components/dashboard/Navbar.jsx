import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FaBell,
  FaSearch,
  FaBars,
  FaCalendarAlt,
  FaUser,
  FaUserMd,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaFileMedical,
  FaSyncAlt,
} from "react-icons/fa";

import {
  getManagementNotifications,
  markManagementNotificationAsRead,
  markAllManagementNotificationsAsRead,
  clearAllManagementNotifications,
} from "../../services/managementNotificationService";

export default function Navbar({
  setSidebarOpen,
}) {
  // =====================================================
  // Management User
  // =====================================================

  const managementUser = JSON.parse(
    localStorage.getItem("managementUser") || "null"
  );

  const userName =
    managementUser?.name || "MediFlow Admin";

  const role =
    managementUser?.role || "Admin";

  const initial =
    userName.charAt(0).toUpperCase();

  // =====================================================
  // Notification State
  // =====================================================

  const [
    notifications,
    setNotifications,
  ] = useState([]);

  const [
    unreadCount,
    setUnreadCount,
  ] = useState(0);

  const [
    notificationOpen,
    setNotificationOpen,
  ] = useState(false);

  const [
    loadingNotifications,
    setLoadingNotifications,
  ] = useState(false);

  const [
    clearingNotifications,
    setClearingNotifications,
  ] = useState(false);

  const notificationRef =
    useRef(null);

  // =====================================================
  // Fetch Notifications
  // =====================================================

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);

      const data =
        await getManagementNotifications();

      console.log(
        "Management notifications:",
        data
      );

      setNotifications(
        Array.isArray(data?.notifications)
          ? data.notifications
          : []
      );

      setUnreadCount(
        Number(data?.unreadCount || 0)
      );
    } catch (error) {
      console.error(
        "Failed to fetch management notifications:",
        error
      );
    } finally {
      setLoadingNotifications(false);
    }
  };

  // =====================================================
  // Initial Load
  // =====================================================

  useEffect(() => {
    fetchNotifications();
  }, []);

  // =====================================================
  // Automatic Refresh
  // =====================================================

  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // =====================================================
  // Close Dropdown When Clicking Outside
  // =====================================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // =====================================================
  // Notification Bell Click
  // IMPORTANT:
  // Always fetch latest notifications
  // =====================================================

  const handleNotificationToggle =
    async () => {
      const nextState =
        !notificationOpen;

      setNotificationOpen(nextState);

      if (nextState) {
        await fetchNotifications();
      }
    };

  // =====================================================
  // Mark One Notification As Read
  // =====================================================

  const handleNotificationClick =
    async (notification) => {
      try {
        if (!notification.isRead) {
          await markManagementNotificationAsRead(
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
        }
      } catch (error) {
        console.error(
          "Failed to mark notification as read:",
          error
        );
      }
    };

  // =====================================================
  // Mark All Notifications As Read
  // =====================================================

  const handleMarkAllAsRead =
    async () => {
      try {
        await markAllManagementNotificationsAsRead();

        setNotifications((prev) =>
          prev.map((item) => ({
            ...item,
            isRead: true,
          }))
        );

        setUnreadCount(0);
      } catch (error) {
        console.error(
          "Failed to mark all notifications as read:",
          error
        );
      }
    };

  // =====================================================
  // Clear All Notifications
  // =====================================================

  const handleClearAllNotifications =
    async () => {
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
        setClearingNotifications(true);

        await clearAllManagementNotifications();

        setNotifications([]);
        setUnreadCount(0);
        setNotificationOpen(false);
      } catch (error) {
        console.error(
          "Failed to clear management notifications:",
          error
        );
      } finally {
        setClearingNotifications(false);
      }
    };

  // =====================================================
  // Notification Icon
  // =====================================================

  const getNotificationIcon = (
    type
  ) => {
    switch (type) {
      case "Appointment":
        return (
          <FaCalendarAlt className="text-blue-600" />
        );

      case "Patient Registration":
      case "Patient":
        return (
          <FaUser className="text-green-600" />
        );

      case "Doctor":
        return (
          <FaUserMd className="text-purple-600" />
        );

      case "Billing":
        return (
          <FaFileInvoiceDollar className="text-orange-600" />
        );

      case "Payment":
        return (
          <FaMoneyBillWave className="text-emerald-600" />
        );

      case "Medical Record":
        return (
          <FaFileMedical className="text-cyan-600" />
        );

      case "Status":
        return (
          <FaSyncAlt className="text-indigo-600" />
        );

      default:
        return (
          <FaBell className="text-slate-600" />
        );
    }
  };

  // =====================================================
  // Notification Time
  // =====================================================

  const formatNotificationTime = (
    date
  ) => {
    if (!date) {
      return "";
    }

    const notificationDate =
      new Date(date);

    const now = new Date();

    const difference =
      now.getTime() -
      notificationDate.getTime();

    const minutes = Math.floor(
      difference / 60000
    );

    if (minutes < 1) {
      return "Just now";
    }

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours = Math.floor(
      minutes / 60
    );

    if (hours < 24) {
      return `${hours} hr ago`;
    }

    const days = Math.floor(
      hours / 24
    );

    if (days === 1) {
      return "Yesterday";
    }

    if (days < 7) {
      return `${days} days ago`;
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

  return (
    <div
      className="
        w-full
        h-full
        flex
        items-center
        px-4
        sm:px-6
        lg:px-8
      "
    >

      {/* =========================================
          LEFT SECTION
      ========================================= */}

      <div
        className="
          flex
          items-center
          gap-3
          flex-1
          min-w-0
        "
      >

        {/* Mobile Menu */}

        <button
          type="button"
          onClick={() =>
            setSidebarOpen(true)
          }
          className="
            lg:hidden
            p-2
            rounded-lg
            hover:bg-slate-100
            transition
            flex-shrink-0
          "
        >
          <FaBars
            size={20}
            className="text-slate-700"
          />
        </button>

        {/* Dashboard Title */}

        <div
          className="
            min-w-0
            flex-1
          "
        >
          <h2
            className="
              text-xl
              sm:text-2xl
              lg:text-3xl
              font-bold
              text-slate-800
              leading-tight
              truncate
            "
          >
            Management Dashboard
          </h2>

          <p
            className="
              text-sm
              lg:text-base
              text-slate-500
              mt-1
              truncate
            "
          >
            Welcome back, {userName} 👋
          </p>
        </div>
      </div>

      {/* =========================================
          RIGHT SECTION
      ========================================= */}

      <div
        className="
          flex
          items-center
          gap-2
          lg:gap-3
          xl:gap-4
          flex-shrink-0
          ml-4
        "
      >

        {/* Search */}

        <div
          className="
            hidden
            md:flex
            items-center
            bg-slate-100
            rounded-xl
            px-4
            py-3
            w-48
            lg:w-56
            xl:w-72
            2xl:w-80
            flex-shrink-0
          "
        >
          <FaSearch
            className="
              text-slate-400
              flex-shrink-0
            "
          />

          <input
            type="text"
            placeholder="Search..."
            className="
              bg-transparent
              outline-none
              ml-3
              w-full
              min-w-0
              text-slate-700
              placeholder:text-slate-400
            "
          />
        </div>

        {/* =========================================
            NOTIFICATIONS
        ========================================= */}

        <div
          ref={notificationRef}
          className="relative"
        >

          <button
            type="button"
            onClick={
              handleNotificationToggle
            }
            className="
              relative
              p-3
              rounded-xl
              bg-slate-100
              hover:bg-slate-200
              transition
              flex-shrink-0
            "
            aria-label="Notifications"
          >
            <FaBell
              size={18}
              className="text-slate-600"
            />

            {/* Unread Count */}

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

          {/* =========================================
              DROPDOWN
          ========================================= */}

          {notificationOpen && (
            <div
              className="
                absolute
                right-0
                top-14
                w-[350px]
                sm:w-[400px]
                max-w-[calc(100vw-32px)]
                bg-white
                rounded-2xl
                shadow-xl
                border
                border-slate-200
                overflow-hidden
                z-[100]
              "
            >

              {/* Header */}

              <div
                className="
                  px-5
                  py-4
                  border-b
                  border-slate-200
                  flex
                  items-center
                  justify-between
                  gap-3
                "
              >
                <div>
                  <h3
                    className="
                      text-lg
                      font-bold
                      text-slate-800
                    "
                  >
                    Notifications
                  </h3>

                  <p
                    className="
                      text-xs
                      text-slate-500
                      mt-0.5
                    "
                  >
                    Hospital activity updates
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={
                        handleMarkAllAsRead
                      }
                      className="
                        text-xs
                        font-semibold
                        text-blue-600
                        hover:text-blue-700
                      "
                    >
                      Mark all as read
                    </button>
                  )}

                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={
                        handleClearAllNotifications
                      }
                      disabled={clearingNotifications}
                      className="
                        text-xs
                        font-semibold
                        text-red-500
                        hover:text-red-600
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                      "
                    >
                      {clearingNotifications
                        ? "Clearing..."
                        : "Clear notifications"}
                    </button>
                  )}
                </div>
              </div>

              {/* Notification List */}

              <div
                className="
                  max-h-[420px]
                  overflow-y-auto
                "
              >

                {loadingNotifications &&
                notifications.length === 0 ? (
                  <div
                    className="
                      px-5
                      py-10
                      text-center
                      text-slate-500
                      text-sm
                    "
                  >
                    Loading notifications...
                  </div>
                ) : notifications.length ===
                  0 ? (
                  <div
                    className="
                      px-5
                      py-12
                      text-center
                    "
                  >
                    <FaBell
                      className="
                        mx-auto
                        text-3xl
                        text-slate-300
                        mb-3
                      "
                    />

                    <p
                      className="
                        font-semibold
                        text-slate-600
                      "
                    >
                      No notifications
                    </p>

                    <p
                      className="
                        text-sm
                        text-slate-400
                        mt-1
                      "
                    >
                      New hospital activities
                      will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map(
                    (notification) => (
                      <button
                        key={
                          notification._id
                        }
                        type="button"
                        onClick={() =>
                          handleNotificationClick(
                            notification
                          )
                        }
                        className={`
                          w-full
                          text-left
                          px-5
                          py-4
                          flex
                          gap-3
                          border-b
                          border-slate-100
                          transition
                          hover:bg-slate-50
                          ${
                            !notification.isRead
                              ? "bg-blue-50/50"
                              : "bg-white"
                          }
                        `}
                      >

                        {/* Icon */}

                        <div
                          className="
                            w-10
                            h-10
                            rounded-full
                            bg-slate-100
                            flex
                            items-center
                            justify-center
                            flex-shrink-0
                          "
                        >
                          {getNotificationIcon(
                            notification.type
                          )}
                        </div>

                        {/* Content */}

                        <div
                          className="
                            flex-1
                            min-w-0
                          "
                        >

                          <div
                            className="
                              flex
                              items-start
                              justify-between
                              gap-2
                            "
                          >
                            <p
                              className={`
                                text-sm
                                ${
                                  !notification.isRead
                                    ? "font-bold text-slate-800"
                                    : "font-semibold text-slate-700"
                                }
                              `}
                            >
                              {
                                notification.title
                              }
                            </p>

                            {!notification.isRead && (
                              <span
                                className="
                                  w-2
                                  h-2
                                  rounded-full
                                  bg-blue-600
                                  mt-1.5
                                  flex-shrink-0
                                "
                              />
                            )}
                          </div>

                          <p
                            className="
                              text-sm
                              text-slate-500
                              mt-1
                              leading-5
                            "
                          >
                            {
                              notification.message
                            }
                          </p>

                          <p
                            className="
                              text-xs
                              text-slate-400
                              mt-2
                            "
                          >
                            {formatNotificationTime(
                              notification.createdAt
                            )}
                          </p>

                        </div>

                      </button>
                    )
                  )
                )}

              </div>

            </div>
          )}

        </div>

        {/* =========================================
            USER
        ========================================= */}

        <div
          className="
            flex
            items-center
            gap-3
            flex-shrink-0
          "
        >

          {/* Avatar */}

          <div
            className="
              w-11
              h-11
              rounded-full
              bg-blue-600
              text-white
              flex
              items-center
              justify-center
              font-bold
              text-lg
              flex-shrink-0
            "
          >
            {initial}
          </div>

          {/* User Information */}

          <div
            className="
              hidden
              sm:block
              min-w-[120px]
            "
          >
            <p
              className="
                font-semibold
                text-slate-800
                whitespace-nowrap
                truncate
              "
            >
              {userName}
            </p>

            <p
              className="
                text-sm
                text-slate-500
                whitespace-nowrap
              "
            >
              {role}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}