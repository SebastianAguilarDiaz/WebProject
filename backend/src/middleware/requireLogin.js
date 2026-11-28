/**
 * FILE: requireLogin.js
 * PURPOSE: Guards API routes that need a session-based login. When no user id is stored in the session it replies with a JSON 401 carrying a login URL and a return destination derived from the form body or the current URL, so the React app can show the login screen and bring the user back afterwards. It never renders or redirects to an EJS page.
 * CONTEXT: Middleware layer. It is imported by authRoutes.js (logout), userRoutes.js (name change), principalRoutes.js (MyProfile) and opportunityRoutes.js (create and vote).
 */
// Protects API routes. Instead of redirecting to an EJS login page, it returns
// a JSON 401 that the React app uses to display the login screen.
/**
 * requireLogin
 * Objective: Blocks unauthenticated requests before they reach protected handlers and tells the client where to log in and return to. It replaces the old server-side redirect with a status code and JSON body the frontend can interpret.
 * Input: req — Express request; req.session.userId must be present to pass, and req.body.returnTo (for form actions) or req.originalUrl supplies the destination encoded into the login URL; res — Express response; next — next middleware, called only when the session is authenticated.
 * Output: void — sends 401 JSON { error: "Authentication required.", redirect: "/login?redirect=..." } when the session is missing, otherwise calls next() with no response body.
 */
export const requireLogin = (req, res, next) => {
  if (!req.session.userId) {
    // For form actions, returnTo points to the page that owns the form.
    const target = (req.body && req.body.returnTo) || req.originalUrl;
    return res.status(401).json({
      error: "Authentication required.",
      redirect: `/login?redirect=${encodeURIComponent(target)}`
    });
  }
  next();
};
