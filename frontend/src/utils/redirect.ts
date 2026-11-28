// Client-side equivalent of the backend safeRedirect helper. Only internal
// paths are accepted so a query string cannot send the app to another site.
export function safeRedirect(target: string | null, fallback = "/myProfile"): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return fallback;
  }
  return target;
}
