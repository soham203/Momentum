import { Navigate, Outlet, useLocation, type Location } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  const { state } = useLocation();

  if (loading) return null;
  if (user) {
    // Set by ProtectedRoute: the page the visitor wanted before signing in.
    const from = (state as { from?: Location } | null)?.from;
    return <Navigate to={from ?? "/dashboard"} replace />;
  }

  return <Outlet />;
}
