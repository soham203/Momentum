import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

export function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
