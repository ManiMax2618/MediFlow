import api from "./api";

// =====================================================
// Get Logged-in Patient's Prescriptions
// =====================================================

export const getMyPrescriptions = async () => {
  const token = localStorage.getItem("patientToken");

  const response = await api.get(
    "/patient-medical-records/prescriptions",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};