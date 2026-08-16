import API from "./api";

// =====================================================
// Patient Appointment APIs
// =====================================================

// Book a new appointment
export const bookAppointment = async (data) => {
  const token = localStorage.getItem("patientToken");

  const response = await API.post(
    "/appointments",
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
// Get logged-in patient's appointments
// =====================================================

export const getMyAppointments = async () => {
  const token = localStorage.getItem("patientToken");

  const response = await API.get(
    "/appointments/my",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


// =====================================================
// Get Single Appointment
// =====================================================

export const getAppointmentById = async (id) => {
  const token = localStorage.getItem("patientToken");

  const response = await API.get(
    `/appointments/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


// =====================================================
// Cancel Appointment
// =====================================================

export const cancelAppointment = async (id) => {
  const token = localStorage.getItem("patientToken");

  const response = await API.put(
    `/appointments/${id}/cancel`,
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
// Management Appointment APIs
// =====================================================

// Get all appointments - Management Portal
export const getAllAppointments = async () => {
  const token =
    localStorage.getItem("managementToken");

  if (!token) {
    throw new Error(
      "Management authentication token not found"
    );
  }

  const response = await API.get(
    "/appointments/management",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};