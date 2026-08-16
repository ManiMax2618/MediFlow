import api from "./api";

// =====================================================
// Management Dashboard Statistics
// =====================================================

export const getDashboardStats = async () => {
  // Management login token
  const token =
    localStorage.getItem("managementToken") ||
    localStorage.getItem("token");

  const response = await api.get(
    "/management/dashboard-stats",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};