import { Navigate } from "react-router-dom";

function isTokenValid(token) {
  if (!token) {
    return false;
  }

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    // If JWT contains expiration time, check it
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return false;
    }

    return true;
  } catch (error) {
    console.error("Invalid management token:", error);
    return false;
  }
}

export default function ProtectedRoute({ children }) {
  const managementToken = localStorage.getItem("managementToken");

  if (!isTokenValid(managementToken)) {
    localStorage.removeItem("managementToken");

    return <Navigate to="/login" replace />;
  }

  return children;
}