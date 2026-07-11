import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import type { UserRole } from "../types/domain";

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="page-shell text-sm text-slate-600">Loading secure session...</div>;
  }

  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
