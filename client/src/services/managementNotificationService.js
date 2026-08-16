import api from "./api";

// =====================================================
// Get Management Notifications
// =====================================================

export const getManagementNotifications = async () => {
  const token =
    localStorage.getItem("managementToken");

  if (!token) {
    throw new Error(
      "Management authentication token not found"
    );
  }

  const response = await api.get(
    "/management-notifications",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Mark One Management Notification as Read
// =====================================================

export const markManagementNotificationAsRead =
  async (notificationId) => {
    const token =
      localStorage.getItem("managementToken");

    if (!token) {
      throw new Error(
        "Management authentication token not found"
      );
    }

    const response = await api.put(
      `/management-notifications/${notificationId}/read`,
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
// Mark All Management Notifications as Read
// =====================================================

export const markAllManagementNotificationsAsRead =
  async () => {
    const token =
      localStorage.getItem("managementToken");

    if (!token) {
      throw new Error(
        "Management authentication token not found"
      );
    }

    const response = await api.put(
      "/management-notifications/read-all",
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
// Clear All Management Notifications
// =====================================================

export const clearAllManagementNotifications =
  async () => {
    const token =
      localStorage.getItem("managementToken");

    if (!token) {
      throw new Error(
        "Management authentication token not found"
      );
    }

    const response = await api.delete(
      "/management-notifications",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };
