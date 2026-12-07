import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Layout from "./Layout.jsx";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <div className="screen-center">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return <Layout />;
}
