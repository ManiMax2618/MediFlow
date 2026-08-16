import API from "./api";

// =============================
// Patient Registration
// =============================
export const registerPatient = async (data) => {
  const response = await API.post(
    "/patients/register",
    data
  );

  return response.data;
};

// =============================
// Patient Login
// =============================
export const loginPatient = async (data) => {
  const response = await API.post(
    "/patients/login",
    data
  );

  return response.data;
};

// =============================
// Management Registration
// =============================
export const registerManagement = async (managementData) => {
  const response = await API.post(
    "/management/register",
    managementData
  );

  return response.data;
};

// =============================
// Management Login
// =============================
export const loginManagement = async (loginData) => {
  const response = await API.post(
    "/management/login",
    loginData
  );

  return response.data;
};