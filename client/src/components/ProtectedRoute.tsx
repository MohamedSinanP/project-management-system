
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../redux/hooks";

const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized } = useAppSelector(
    (state) => state.auth
  );

  // Wait until the initial authentication check finishes
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
      </div>
    );
  }

  // Redirect unauthenticated users to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Allow access to protected routes
  return <Outlet />;
};

export default ProtectedRoute;
