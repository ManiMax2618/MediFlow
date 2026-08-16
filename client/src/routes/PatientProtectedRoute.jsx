import { Navigate } from "react-router-dom";

function isTokenValid(token) {
  if (!token) {
    return false;
  }

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    // Check JWT expiration
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return false;
    }

    return true;
  } catch (error) {
    console.error("Invalid patient token:", error);
    return false;
  }
}

export default function PatientProtectedRoute({ children }) {
  const patientToken = localStorage.getItem("patientToken");
  const patient = localStorage.getItem("patient");

  if (!patientToken || !patient || !isTokenValid(patientToken)) {
    localStorage.removeItem("patientToken");
    localStorage.removeItem("patient");

    return <Navigate to="/patient/login" replace />;
  }

  return children;
}