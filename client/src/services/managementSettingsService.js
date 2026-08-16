import api from "./api";

// =====================================================
// Get Management Profile
// =====================================================

export const getManagementProfile = async () => {
  const token =
    localStorage.getItem("managementToken");

  if (!token) {
    throw new Error(
      "Management authentication token not found"
    );
  }

  const response = await api.get(
    "/management/profile",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


// =====================================================
// Update Management Profile
// =====================================================

export const updateManagementProfile = async (
  profileData
) => {
  const token =
    localStorage.getItem("managementToken");

  if (!token) {
    throw new Error(
      "Management authentication token not found"
    );
  }

  const response = await api.put(
    "/management/profile",
    profileData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


// =====================================================
// Change Management Password
// =====================================================

export const changeManagementPassword = async (
  passwordData
) => {
  const token =
    localStorage.getItem("managementToken");

  if (!token) {
    throw new Error(
      "Management authentication token not found"
    );
  }

  const response = await api.put(
    "/management/change-password",
    passwordData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


// =====================================================
// Get Notification Preferences
// =====================================================

export const getManagementNotificationPreferences =
  async () => {
    const token =
      localStorage.getItem("managementToken");

    if (!token) {
      throw new Error(
        "Management authentication token not found"
      );
    }

    const response = await api.get(
      "/management/notification-preferences",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };


// =====================================================
// Update Notification Preferences
// =====================================================

export const updateManagementNotificationPreferences =
  async (preferences) => {
    const token =
      localStorage.getItem("managementToken");

    if (!token) {
      throw new Error(
        "Management authentication token not found"
      );
    }

    const response = await api.put(
      "/management/notification-preferences",
      preferences,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };