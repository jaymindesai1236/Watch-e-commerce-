import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();

  const normalizeRole = (value) => {
    if (!value || typeof value !== "string") {
      return "";
    }

    return value.toLowerCase();
  };
  
  if (!user) return <Navigate to="/login" replace />;

  if (role) {
    const activeRole = normalizeRole(user.roleKey || user.role);
    const allowedRoles = Array.isArray(role)
      ? role.map(normalizeRole)
      : [normalizeRole(role)];

    if (!allowedRoles.includes(activeRole)) {
      return <Navigate to="/" replace />;
    }
  }
  
  return children;
}
