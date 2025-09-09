import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext_Tp";

export default function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user || !user.appAdmin) return <Navigate to="/" replace />;
  return children;
}
