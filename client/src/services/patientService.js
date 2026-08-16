import api from "./api";

// =====================================================
// Get All Patients
// =====================================================

export const getPatients = async () => {
  const response = await api.get("/patients");

  return response.data;
};

// =====================================================
// Add New Patient
// =====================================================

export const addPatient = async (patientData) => {
  const response = await api.post(
    "/patients/register",
    patientData
  );

  return response.data;
};

// =====================================================
// Update Patient
// =====================================================

export const updatePatient = async (
  id,
  patientData
) => {
  const response = await api.put(
    `/patients/${id}`,
    patientData
  );

  return response.data;
};

// =====================================================
// Delete Patient
// =====================================================

export const deletePatient = async (id) => {
  const response = await api.delete(
    `/patients/${id}`
  );

  return response.data;
};

// =====================================================
// Get Logged-in Patient Dashboard
// =====================================================

export const getPatientDashboard = async () => {
  const token =
    localStorage.getItem("patientToken");

  const response = await api.get(
    "/patients/me/dashboard",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Logged-in Patient Profile
// =====================================================

export const getMyProfile = async () => {
  const token =
    localStorage.getItem("patientToken");

  const response = await api.get(
    "/patients/me/profile",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Update Logged-in Patient Profile
// =====================================================

export const updateMyProfile = async (
  patientData
) => {
  const token =
    localStorage.getItem("patientToken");

  const response = await api.put(
    "/patients/me/profile",
    patientData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Logged-in Patient Medical Records
// =====================================================

export const getMyMedicalRecords = async () => {
  const token =
    localStorage.getItem("patientToken");

  const response = await api.get(
    "/patients/me/medical-records",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Single Patient Medical Record
// =====================================================

export const getMyMedicalRecordById = async (
  id
) => {
  const token =
    localStorage.getItem("patientToken");

  const response = await api.get(
    `/patients/me/medical-records/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};