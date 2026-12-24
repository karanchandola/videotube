import { Skeleton } from "@/components/ui/skeleton";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function AuthLoadingState() {
  return (
    <div
      className="flex min-h-[calc(100svh-3.5rem)] items-center justify-center px-4 py-10"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Checking your session</span>
      <div className="w-full max-w-sm space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-12 rounded-full" />
          <div className="w-full space-y-2">
            <Skeleton className="mx-auto h-5 w-2/3" />
            <Skeleton className="mx-auto h-4 w-5/6" />
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, authChecked } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!authChecked) {
    return <AuthLoadingState />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, authChecked } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!authChecked) {
    return <AuthLoadingState />;
  }

  if (isAuthenticated) {
    // Redirect back to the page they tried to visit, or /videos by default
    const destination = location.state?.from?.pathname || "/videos";
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
