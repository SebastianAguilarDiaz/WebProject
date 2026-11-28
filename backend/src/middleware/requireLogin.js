// Protects API routes. Instead of redirecting to an EJS login page, it returns
// a JSON 401 that the React app uses to display the login screen.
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
