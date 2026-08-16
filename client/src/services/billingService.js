import API from "./api";

// =====================================================
// MANAGEMENT BILLING
// =====================================================

// =====================================================
// Get Billing Statistics
// =====================================================
export const getBillingStats = async () => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get("/billing/stats", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// =====================================================
// Get All Invoices
// =====================================================
export const getAllInvoices = async () => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get("/billing", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// =====================================================
// Get Single Invoice
// =====================================================
export const getInvoiceById = async (id) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.get(`/billing/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// =====================================================
// Create Invoice
// =====================================================
export const createInvoice = async (data) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.post("/billing", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// =====================================================
// Update Invoice
// =====================================================
export const updateInvoice = async (id, data) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.put(`/billing/${id}`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// =====================================================
// Record Payment
// =====================================================
export const recordPayment = async (id, data) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.put(
    `/billing/${id}/payment`,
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
// Cancel Invoice
// =====================================================
export const cancelInvoice = async (id) => {
  const token = localStorage.getItem("managementToken");

  const response = await API.put(
    `/billing/${id}/cancel`,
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
// PATIENT BILLING
// =====================================================

// =====================================================
// Get Logged-in Patient's Invoices
// =====================================================
export const getMyInvoices = async () => {
  const token = localStorage.getItem("patientToken");

  const response = await API.get("/billing/my", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};


// =====================================================
// Get Logged-in Patient's Single Invoice
// =====================================================
export const getMyInvoiceById = async (id) => {
  const token = localStorage.getItem("patientToken");

  const response = await API.get(`/billing/my/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};