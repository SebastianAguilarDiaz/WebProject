/**
 * FILE: redirect.ts
 * PURPOSE: Provides the client-side counterpart of the backend's safeRedirect helper. It validates a redirect target taken from a query string so only internal paths are accepted and external or protocol-relative URLs cannot be used for open redirects. If the target is missing or unsafe it falls back to the profile page by default.
 * CONTEXT: utility function shared by authentication route guards
 */
// Client-side equivalent of the backend safeRedirect helper. Only internal
// paths are accepted so a query string cannot send the app to another site.
/**
 * safeRedirect
 * Objective: Returns a validated internal redirect path or a safe fallback.
 * Input: target — string | null from the "redirect" query parameter; fallback — string defaulting to "/myProfile".
 * Output: string, either the accepted target or the fallback.
 * Data flow: Pure function; called by GuestRoute before navigating an authenticated user away from a guest page.
 */
export function safeRedirect(target: string | null, fallback = "/myProfile"): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return fallback;
  }
  return target;
}
