import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");

  // ❌ NOT LOGGED IN → GO LOGIN
  if (!token) {
    return <Navigate to="/login" />;
  }

  // ✅ LOGGED IN → ALLOW PAGE
  return children;
}