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
    console.error("Invalid doctor token:", error);
    return false;
  }
}

export default function DoctorProtectedRoute({ children }) {
  const doctorToken = localStorage.getItem("doctorToken");

  if (!isTokenValid(doctorToken)) {
    localStorage.removeItem("doctorToken");

    return <Navigate to="/doctor/login" replace />;
  }

  return children;
}