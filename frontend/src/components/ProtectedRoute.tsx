/**
 * FILE: ProtectedRoute.tsx
 * PURPOSE: Guards pages that require an authenticated user, replacing the old server-side requireLogin redirect with a client-side route guard. While the session check is in progress it displays a LoadingState, and when no user is present it redirects to /login while preserving the originally requested path and query string. Authenticated users simply receive their wrapped children.
 * CONTEXT: shared UI component acting as an authentication route guard
 */
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "./PageState";

// Replaces the backend redirect to /login. The requested path is preserved in
// the query string, just like requireLogin did with its redirect parameter.
/**
 * ProtectedRoute
 * Objective: Prevents unauthenticated visitors from viewing protected pages and remembers where they wanted to go for use after login.
 * Input: { children } — ReactNode, the page content to render when a user is authenticated.
 * Output: JSX.Element; either the loading placeholder, a Navigate redirect, or a fragment containing children.
 * Data flow: Reads user and loading from useAuth and the current pathname/search from useLocation; redirects to /login?redirect=<encoded target> when user is null.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState label="Checking your session..." />;
  }

  if (!user) {
    const target = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(target)}`} replace />;
  }

  return <>{children}</>;
}
