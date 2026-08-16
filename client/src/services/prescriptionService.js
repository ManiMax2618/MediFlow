import api from "./api";

// =====================================================
// Get Logged-in Patient Prescriptions
// =====================================================

export const getPatientPrescriptions = async () => {
  const token = localStorage.getItem("patientToken");

  const response = await api.get(
    "/medical-records/me/prescriptions",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};