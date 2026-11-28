import type { ReactNode } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "./PageState";
import { safeRedirect } from "../utils/redirect";

// Signed-in users no longer see the login/register forms, matching the old
// GET /login behaviour which redirected them to their profile.
export default function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();

  if (loading) {
    return <LoadingState label="Checking your session..." />;
  }

  if (user) {
    return <Navigate to={safeRedirect(searchParams.get("redirect"))} replace />;
  }

  return <>{children}</>;
}
