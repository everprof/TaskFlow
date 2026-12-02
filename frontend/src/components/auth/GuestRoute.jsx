import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

function GuestRoute() {
  const { loading, isAuthenticated, isEmailVerified } = useAuth();

  // Wait for the authentication check
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-500" />

          <p className="text-sm text-gray-400">Checking your account...</p>
        </div>
      </main>
    );
  }

  // Redirect authenticated users away from guest pages
  if (isAuthenticated) {
    return <Navigate to={isEmailVerified ? "/" : "/email-verified"} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
