/**
 * FILE: GuestRoute.tsx
 * PURPOSE: Guards the login and registration pages so that already authenticated users are sent away instead of seeing the forms, mirroring the previous GET /login behaviour. It waits for the session check to finish, then either redirects to a validated destination or renders its children. The destination comes from the "redirect" query parameter and is sanitized by the shared safeRedirect helper.
 * CONTEXT: shared UI component acting as an authentication route guard
 */
import type { ReactNode } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "./PageState";
import { safeRedirect } from "../utils/redirect";

// Signed-in users no longer see the login/register forms, matching the old
// GET /login behaviour which redirected them to their profile.
/**
 * GuestRoute
 * Objective: Keeps signed-in users out of guest-only pages and sends them to a safe internal destination after authentication.
 * Input: { children } — ReactNode, the guest-only page content rendered when no user is signed in.
 * Output: JSX.Element; either the loading placeholder, a Navigate redirect, or a fragment containing children.
 * Data flow: Reads user and loading from useAuth and the "redirect" query parameter through useSearchParams; passes that value to safeRedirect before navigating.
 */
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
