import API from "./api";

// =====================================================
// Get All Medical Records
// =====================================================

export const getAllMedicalRecords = async () => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get(
    "/medical-records",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Single Medical Record
// =====================================================

export const getMedicalRecordById = async (id) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get(
    `/medical-records/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Medical Records By Patient
// =====================================================

export const getMedicalRecordsByPatient = async (
  patientId
) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get(
    `/medical-records/patient/${patientId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Medical Records By Doctor
// =====================================================

export const getMedicalRecordsByDoctor = async (
  doctorId
) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get(
    `/medical-records/doctor/${doctorId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Create Medical Record
// =====================================================

export const createMedicalRecord = async (data) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.post(
    "/medical-records",
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Update Medical Record
// =====================================================

export const updateMedicalRecord = async (
  id,
  data
) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.put(
    `/medical-records/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Archive Medical Record
// =====================================================

export const archiveMedicalRecord = async (id) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.put(
    `/medical-records/${id}/archive`,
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
// Get Logged-in Patient's Medical Records
// =====================================================

export const getMyMedicalRecords = async () => {
  const token = localStorage.getItem("patientToken");

  const response = await API.get(
    "/patient-medical-records",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


// =====================================================
// Get Logged-in Patient's Medical Record By ID
// =====================================================

export const getMyMedicalRecordById = async (id) => {
  const token = localStorage.getItem("patientToken");

  const response = await API.get(
    `/patient-medical-records/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};