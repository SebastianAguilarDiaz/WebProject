/**
 * FILE: authJwtRoutes.js
 * PURPOSE: Provides the legacy JWT-based authentication API for clients that do not use session cookies. It accepts registration and login credentials as JSON and returns a signed token together with public user data, and it exposes a protected endpoint that resolves the current user from that token. The main React app uses the session endpoints in authRoutes.js instead, so this router is kept for documented legacy compatibility.
 * CONTEXT: Route layer. server.js mounts this router at /api/auth-jwt and labels it as legacy; handlers call auth-jwt-service.js and the /me handler is guarded by requireAuthJwt.
 */
import express from "express";
import { registerJwt, loginJwt, getMeJwt } from "../../services/auth-jwt-service.js";
import { requireAuthJwt } from "../middleware/requireAuthJwt.js";

const router = express.Router();

// Register with JWT
/**
 * POST /register handler
 * Objective: Handles POST /api/auth-jwt/register and creates a new user account in the JWT flow, returning a token so the client can authenticate without a session cookie. Validation, password hashing and token signing are delegated to registerJwt.
 * Input: req — Express request; req.body, or an empty object when the body is absent, supplies name, email and password; res — Express response; next — next middleware, called with any unexpected service error.
 * Output: Promise<void> | void — sends 400 JSON { error } for validation or duplicate-email failures, otherwise 201 JSON { token, user }; forwards unexpected errors to next(err).
 */
router.post("/register", async (req, res, next) => {
  try {
    const result = await registerJwt(req.body || {});
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }
    return res.status(201).json({ token: result.token, user: result.user });
  } catch (err) {
    next(err);
  }
});

// Login with JWT
/**
 * POST /login handler
 * Objective: Handles POST /api/auth-jwt/login and checks the submitted credentials against stored bcrypt hashes so an existing user can obtain a fresh JWT. loginJwt returns either a readable error or a signed token plus public user data.
 * Input: req — Express request; req.body, or an empty object when the body is absent, supplies email and password; res — Express response; next — next middleware, called with any unexpected service error.
 * Output: Promise<void> | void — sends 401 JSON { error } when the credentials are wrong, otherwise 200 JSON { token, user }; forwards unexpected errors to next(err).
 */
router.post("/login", async (req, res, next) => {
  try {
    const result = await loginJwt(req.body || {});
    if (result.error) {
      return res.status(401).json({ error: result.error });
    }
    return res.status(200).json({ token: result.token, user: result.user });
  } catch (err) {
    next(err);
  }
});

// Get current user with JWT
/**
 * GET /me handler
 * Objective: Handles GET /api/auth-jwt/me and returns the public profile of the user identified by the verified token, letting a legacy client confirm who is logged in. requireAuthJwt runs first and rejects missing or invalid tokens.
 * Input: req — Express request; req.headers.authorization must contain "Bearer <jwt>" and req.user.id is set by requireAuthJwt from the token's sub claim; res — Express response; next — next middleware, called with any unexpected service error.
 * Output: Promise<void> | void — sends 401 JSON { error: "Unauthorized" } when the resolved user no longer exists, otherwise 200 JSON { user }; forwards unexpected errors to next(err).
 */
router.get("/me", requireAuthJwt, async (req, res, next) => {
  try {
    const user = await getMeJwt(req.user.id);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    return res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
