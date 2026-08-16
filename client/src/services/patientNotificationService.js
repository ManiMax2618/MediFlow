import api from "./api";

// =====================================================
// Get My Notifications
// =====================================================

export const getMyNotifications = async () => {
  const token = localStorage.getItem("patientToken");

  const response = await api.get(
    "/patients/me/notifications",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Mark One Notification as Read
// =====================================================

export const markNotificationAsRead = async (
  notificationId
) => {
  const token = localStorage.getItem("patientToken");

  const response = await api.put(
    `/patients/me/notifications/${notificationId}/read`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Mark All Notifications as Read
// =====================================================

export const markAllNotificationsAsRead =
  async () => {
    const token =
      localStorage.getItem("patientToken");

    const response = await api.put(
      "/patients/me/notifications/read-all",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };

// =====================================================
// Clear All Patient Notifications
// =====================================================

export const clearAllNotifications =
  async () => {
    const token =
      localStorage.getItem("patientToken");

    const response = await api.delete(
      "/patients/me/notifications",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };
