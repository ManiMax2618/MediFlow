import api from "./api";

// =============================
// Add Doctor
// =============================

export const addDoctor = async (doctorData) => {
  const response = await api.post(
    "/doctors",
    doctorData
  );

  return response.data;
};

// =============================
// Get All Doctors
// =============================

export const getDoctors = async () => {
  const response = await api.get("/doctors");

  return response.data;
};

// =============================
// Get Single Doctor
// =============================

export const getDoctorById = async (id) => {
  const response = await api.get(
    `/doctors/${id}`
  );

  return response.data;
};

// =============================
// Update Doctor
// =============================

export const updateDoctor = async (
  id,
  doctorData
) => {
  const response = await api.put(
    `/doctors/${id}`,
    doctorData
  );

  return response.data;
};

// =============================
// Delete Doctor
// =============================

export const deleteDoctor = async (id) => {
  const response = await api.delete(
    `/doctors/${id}`
  );

  return response.data;
};

// =============================
// Doctor Login
// =============================

export const loginDoctor = async (loginData) => {
  const response = await api.post(
    "/doctors/login",
    loginData
  );

  return response.data;
};

// =============================
// Get Doctor Appointments
// =============================

export const getDoctorAppointments = async () => {
  const token =
    localStorage.getItem("doctorToken");

  const response = await api.get(
    "/appointments/doctor",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =============================
// Update Appointment Status
// =============================

export const updateDoctorAppointmentStatus = async (
  appointmentId,
  status
) => {
  const token =
    localStorage.getItem("doctorToken");

  const response = await api.put(
    `/appointments/doctor/${appointmentId}/status`,
    {
      status,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =============================
// Create Doctor Consultation
// =============================

export const createDoctorConsultation = async (
  appointmentId,
  consultationData
) => {
  const token =
    localStorage.getItem("doctorToken");

  const response = await api.post(
    `/medical-records/consultation/${appointmentId}`,
    consultationData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Patient Medical History - Doctor
// =====================================================

export const getDoctorPatientHistory = async (
  patientId
) => {
  const token =
    localStorage.getItem("doctorToken");

  const response = await api.get(
    `/medical-records/doctor/patient/${patientId}/history`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Get Logged-in Doctor Profile
// =====================================================

export const getDoctorProfile = async () => {
  const token =
    localStorage.getItem("doctorToken");

  const response = await api.get(
    "/doctors/me",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Update Logged-in Doctor Profile
// =====================================================

export const updateDoctorProfile = async (
  profileData
) => {
  const token =
    localStorage.getItem("doctorToken");

  const response = await api.put(
    "/doctors/me",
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
// Get Logged-in Doctor's Medical Records
// =====================================================

export const getMyDoctorMedicalRecords = async () => {
  const token =
    localStorage.getItem("doctorToken");

  if (!token) {
    throw new Error(
      "Doctor authentication token not found"
    );
  }

  const response = await api.get(
    "/medical-records/doctor/my",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// DOCTOR NOTIFICATIONS
// =====================================================

// =====================================================
// Get Logged-in Doctor Notifications
// =====================================================

export const getDoctorNotifications = async () => {
  const token =
    localStorage.getItem("doctorToken");

  if (!token) {
    throw new Error(
      "Doctor authentication token not found"
    );
  }

  const response = await api.get(
    "/doctor-notifications",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// Mark One Doctor Notification as Read
// =====================================================

export const markDoctorNotificationAsRead =
  async (notificationId) => {
    const token =
      localStorage.getItem("doctorToken");

    if (!token) {
      throw new Error(
        "Doctor authentication token not found"
      );
    }

    const response = await api.put(
      `/doctor-notifications/${notificationId}/read`,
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
// Mark All Doctor Notifications as Read
// =====================================================

export const markAllDoctorNotificationsAsRead =
  async () => {
    const token =
      localStorage.getItem("doctorToken");

    if (!token) {
      throw new Error(
        "Doctor authentication token not found"
      );
    }

    const response = await api.put(
      "/doctor-notifications/read-all",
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
// Clear All Doctor Notifications
// =====================================================

export const clearAllDoctorNotifications =
  async () => {
    const token =
      localStorage.getItem("doctorToken");

    if (!token) {
      throw new Error(
        "Doctor authentication token not found"
      );
    }

    const response = await api.delete(
      "/doctor-notifications",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };
