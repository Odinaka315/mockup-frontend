import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const AdminRoute = () => {
  const { user, isAuthenticated } = useContext(AuthContext);

  // If not logged in at all, send to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If logged in but NOT an admin, kick them back to the homepage
  if (!user?.is_admin) {
    return <Navigate to="/" replace />;
  }

  // If they are an admin, let them see the nested admin routes!
  return <Outlet />;
};

export default AdminRoute;
