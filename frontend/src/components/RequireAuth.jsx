import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function RequireAuth({ children }) {
  const { user } = useAuth();
  if (user === undefined) {
    return <div className="min-h-screen bg-ink flex items-center justify-center text-mist/50 font-display text-2xl">Loading…</div>;
  }
  if (!user) return <Navigate to="/admin/login" replace />;
  return children;
}
