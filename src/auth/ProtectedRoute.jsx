import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext_Tp";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/timedpayment/login" replace />;
  return children;
}
