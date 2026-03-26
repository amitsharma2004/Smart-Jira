import { useUser } from "../context/UserContext";
import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useUser();

  if (loading) return null; // wait for session check

  if (!user) return <Navigate to="/auth" replace />;

  return <>{children}</>;
}
