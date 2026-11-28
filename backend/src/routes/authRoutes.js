/**
 * FILE: authRoutes.js
 * PURPOSE: Defines the session-cookie authentication API consumed by the React frontend. It exposes an endpoint that reports whether a session is active, endpoints that log a user in with an email/password pair or register a new account, and a protected endpoint that destroys the session. Successful login and registration write req.session.userId and return a sanitized redirect target so the client can navigate to a safe internal page.
 * CONTEXT: Route layer. server.js mounts this router at /api/auth; its handlers call auth-service.js and user-service.js and reuse the requireLogin middleware for the logout route.
 */
import express from "express";
import { registerUser, loginUser, safeRedirect } from "../../services/auth-service.js";
import { getUserById } from "../../services/user-service.js";
import { requireLogin } from "../middleware/requireLogin.js";

const router = express.Router();

// Returns to the requested internal page after logging in.
const redirectTarget = (req) => safeRedirect(req.body?.redirect || req.query.redirect, "/myProfile");

// Replaces GET /login: the React app owns the form, the backend only reports
// whether a session is active.
/**
 * GET /me handler
 * Objective: Handles GET /api/auth/me and reports whether the current session belongs to a valid user, so the React app can decide whether to show the login screen or the profile. If the stored user no longer exists, the stale session is destroyed before answering.
 * Input: req — Express request; req.session.userId holds the id written at login or registration and may be absent; res — Express response; next — next middleware, called with any database error.
 * Output: Promise<void> | void — sends 200 JSON { authenticated: false, user: null } when there is no session or the user is gone, otherwise 200 JSON { authenticated: true, user }; forwards errors to next(err).
 */
router.get("/me", async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.json({ authenticated: false, user: null });
    }

    const user = await getUserById(req.session.userId);
    if (!user) {
      return req.session.destroy(() => {
        res.json({ authenticated: false, user: null });
      });
    }

    return res.json({ authenticated: true, user });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /login handler
 * Objective: Handles POST /api/auth/login and verifies the submitted credentials so a returning user can start an authenticated session. It uses loginUser for bcrypt verification and the safeRedirect helper to choose the internal page the client should open after success.
 * Input: req — Express request; req.body.email and req.body.password are the submitted credentials, and req.body.redirect or req.query.redirect may contain the desired post-login destination; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — on bad credentials sends 401 JSON with an error message and the submitted email; on success stores req.session.userId and sends 200 JSON { outcome: "success", user, redirectTo }; forwards errors to next(err).
 */
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await loginUser(email, password);

    if (!user) {
      return res.status(401).json({
        error: "Incorrect email or password.",
        values: { email: email || "" }
      });
    }

    req.session.userId = user.id;
    return res.json({
      outcome: "success",
      user,
      redirectTo: redirectTarget(req)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /register handler
 * Objective: Handles POST /api/auth/register and creates a new account after checking that the two password fields match. It delegates validation, normalization and hashing to registerUser, then starts a session for the new user just like the login flow.
 * Input: req — Express request; req.body contains name, email, password and confirmPassword, with an optional redirect in req.body.redirect or req.query.redirect; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 400 JSON with an error and the submitted name/email when passwords differ or registration fails; on success stores req.session.userId and sends 201 JSON { outcome: "success", user, redirectTo }; forwards errors to next(err).
 */
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};
    const values = { name: name || "", email: email || "" };

    if (password !== confirmPassword) {
      return res.status(400).json({
        error: "The passwords do not match.",
        values
      });
    }

    const result = await registerUser({ name, email, password });
    if (result.error) {
      return res.status(400).json({ error: result.error, values });
    }

    req.session.userId = result.user.id;
    return res.status(201).json({
      outcome: "success",
      user: result.user,
      redirectTo: redirectTarget(req)
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /logout handler
 * Objective: Handles POST /api/auth/logout and ends the authenticated session so subsequent requests are treated as anonymous. The requireLogin middleware runs first, so only a signed-in user reaches this handler.
 * Input: req — Express request; req.session.userId is guaranteed by requireLogin and the session object is destroyed here; res — Express response; next — next middleware, not used by this handler although requireLogin receives it.
 * Output: void — destroys the session and sends 200 JSON { outcome: "success", redirectTo: "/" }.
 */
router.post("/logout", requireLogin, (req, res) => {
  req.session.destroy(() => {
    res.json({ outcome: "success", redirectTo: "/" });
  });
});

export default router;
