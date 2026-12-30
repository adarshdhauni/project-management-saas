import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import GlobalLoader from "@/components/feedback/loading/GlobalLoader";

const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized } = useSelector((state) => state.auth);

  const location = useLocation();

  if (!isInitialized) {
    return <GlobalLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
